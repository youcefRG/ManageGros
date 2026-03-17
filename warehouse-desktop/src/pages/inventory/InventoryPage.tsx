import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, TextField, Button, Dialog, DialogTitle, 
  DialogContent, DialogActions, Stack, Chip, InputAdornment,
  MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import { Search, Plus, Minus, Package, AlertTriangle, Users } from 'lucide-react';
import { apiClient } from '../../api/apiClient';
import type { Product, Supplier } from '../../api/models';
import type { ApiResponse, Paginated } from '../../api/types';

export const InventoryPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [barcodeMode, setBarcodeMode] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    barcode: '',
    supplierId: '',
    purchasePrice: 0,
    salePrice: 0,
    stockQuantity: 0
  });

  const fetchProducts = async () => {
    try {
      const response = await apiClient.get<ApiResponse<Paginated<Product>>>('/products?limit=500');
      const data = response.data.data;
      setProducts(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await apiClient.get<ApiResponse<Paginated<Supplier>>>('/suppliers?limit=100');
      const data = response.data.data;
      setSuppliers(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      console.error('Failed to fetch suppliers', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (barcodeMode && search.length > 3) {
      const found = products.find(p => p.barcode === search);
      if (found) {
        setSelectedProduct(found);
        setDialogOpen(true);
        setBarcodeMode(false);
        setSearch('');
      }
    }
  }, [search, barcodeMode, products]);

  const handleAddProduct = async () => {
    try {
      const payload = { ...newProduct };
      if (!payload.supplierId) delete (payload as any).supplierId;
      await apiClient.post('/products', payload);
      setAddProductOpen(false);
      setNewProduct({ name: '', category: '', barcode: '', supplierId: '', purchasePrice: 0, salePrice: 0, stockQuantity: 0 });
      fetchProducts();
    } catch (err) {
      console.error('Failed to add product', err);
    }
  };

  const handleAdjustStock = async (type: 'in' | 'out') => {
    if (!selectedProduct) return;
    
    try {
      const newQuantity = type === 'in' 
        ? Number(selectedProduct.stockQuantity) + Number(adjustAmount)
        : Number(selectedProduct.stockQuantity) - Number(adjustAmount);

      if (newQuantity < 0) {
        alert("Stock cannot be negative!");
        return;
      }

      await apiClient.put(`/products/${selectedProduct.id}`, {
        stockQuantity: newQuantity
      });

      // Also create a stock movement record
      await apiClient.post('/stock-movements', {
        productId: selectedProduct.id,
        quantity: Number(adjustAmount),
        movementType: type === 'in' ? 'in' : 'out'
      });

      setDialogOpen(false);
      setAdjustAmount(0);
      fetchProducts();
    } catch (err) {
      console.error('Failed to adjust stock', err);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));
    
    const matchesSupplier = selectedSupplierId === 'all' || p.supplierId === selectedSupplierId;
    
    return matchesSearch && matchesSupplier;
  });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Warehouse Inventory
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControl size="small" sx={{ width: 200 }}>
            <InputLabel>Filter by Supplier</InputLabel>
            <Select
              label="Filter by Supplier"
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
            >
              <MenuItem value="all">All Suppliers</MenuItem>
              {suppliers.map(s => (
                <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Plus size={18} />}
            onClick={() => setAddProductOpen(true)}
            sx={{ px: 3 }}
          >
            Add Product
          </Button>
          <Button
            variant={barcodeMode ? "contained" : "outlined"}
            color="secondary"
            startIcon={<Package size={18} />}
            onClick={() => {
              setBarcodeMode(!barcodeMode);
              setSearch('');
            }}
          >
            {barcodeMode ? "Scanning..." : "Scan Mode"}
          </Button>
          <TextField
            placeholder={barcodeMode ? "Scan Barcode..." : "Search products..."}
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: 300 }}
            autoFocus={barcodeMode}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              ),
            }}
          />
        </Stack>
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3, overflow: 'hidden' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.100' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Barcode</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Supplier</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Price</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Stock</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id} hover>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{product.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{product.id}</Typography>
                </TableCell>
                <TableCell><Chip label={product.category} size="small" variant="outlined" /></TableCell>
                <TableCell><code>{product.barcode || '—'}</code></TableCell>
                <TableCell>{product.supplier?.name || '—'}</TableCell>
                <TableCell align="right">{Number(product.salePrice).toFixed(2)} DA</TableCell>
                <TableCell align="center">
                  <Chip 
                    label={product.stockQuantity} 
                    color={product.stockQuantity <= 10 ? 'error' : 'success'} 
                    sx={{ minWidth: 60, fontWeight: 'bold' }}
                  />
                </TableCell>
                <TableCell align="center">
                  <Button 
                    variant="contained" 
                    size="small" 
                    color="info"
                    onClick={() => {
                      setSelectedProduct(product);
                      setDialogOpen(true);
                    }}
                  >
                    Adjust
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>Adjust Stock</DialogTitle>
        <DialogContent>
          {selectedProduct && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold">{selectedProduct.name}</Typography>
              <Typography variant="body2" color="text.secondary">Current Stock: {selectedProduct.stockQuantity}</Typography>
              <TextField
                autoFocus
                fullWidth
                label="Quantity to Change"
                type="number"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(Math.max(0, Number(e.target.value)))}
                InputProps={{ inputProps: { min: 0 } }}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, justifyContent: 'center', gap: 2 }}>
          <Button 
            fullWidth
            variant="contained" 
            color="success" 
            startIcon={<Plus size={18} />}
            onClick={() => handleAdjustStock('in')}
            disabled={adjustAmount <= 0}
          >
            RESTOCK (IN)
          </Button>
          <Button 
            fullWidth
            variant="contained" 
            color="error" 
            startIcon={<Minus size={18} />}
            onClick={() => handleAdjustStock('out')}
            disabled={adjustAmount <= 0 || (selectedProduct ? selectedProduct.stockQuantity < adjustAmount : true)}
          >
            REMOVE (OUT)
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={addProductOpen} onClose={() => setAddProductOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Add New Product</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="Category"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              />
              <TextField
                fullWidth
                label="Barcode"
                value={newProduct.barcode}
                onChange={(e) => setNewProduct({ ...newProduct, barcode: e.target.value })}
              />
            </Stack>
            
            <FormControl fullWidth>
              <InputLabel>Supplier</InputLabel>
              <Select
                label="Supplier"
                value={newProduct.supplierId}
                onChange={(e) => setNewProduct({ ...newProduct, supplierId: e.target.value })}
              >
                <MenuItem value=""><em>None</em></MenuItem>
                {suppliers.map(s => (
                  <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                type="number"
                label="Purchase Price (DA)"
                value={newProduct.purchasePrice}
                onChange={(e) => setNewProduct({ ...newProduct, purchasePrice: Number(e.target.value) })}
              />
              <TextField
                fullWidth
                type="number"
                label="Sale Price (DA)"
                value={newProduct.salePrice}
                onChange={(e) => setNewProduct({ ...newProduct, salePrice: Number(e.target.value) })}
              />
            </Stack>
            <TextField
              fullWidth
              type="number"
              label="Initial Stock Quantity"
              value={newProduct.stockQuantity}
              onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: Number(e.target.value) })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setAddProductOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleAddProduct}
            disabled={!newProduct.name || !newProduct.category || newProduct.purchasePrice <= 0 || newProduct.salePrice <= 0}
            sx={{ px: 4 }}
          >
            Create Product
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
