import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Stack, Chip, Button, IconButton, Dialog, 
  DialogTitle, DialogContent, DialogActions, Grid, Divider, List, ListItem, ListItemText,
  TextField, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import { Users, Eye, Receipt, Phone, MapPin, Globe, Plus, Minus, Package } from 'lucide-react';
import { apiClient } from '../../api/apiClient';
import type { Supplier, SupplierInvoice, Product } from '../../api/models';
import type { ApiResponse, Paginated } from '../../api/types';

export const SuppliersPage: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  
  const [stockDialogOpen, setStockDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockAmount, setStockAmount] = useState(0);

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
    fetchSuppliers();
  }, []);

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD' }).format(Number(amount));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Supplier Directory
        </Typography>
        <Chip icon={<Users size={16} />} label={`${suppliers.length} Registered Suppliers`} variant="outlined" color="primary" />
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3, overflow: 'hidden' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.100' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Company Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Contact Person</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Phone</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>RC / NIF</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Current Balance</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {suppliers.map((s) => (
              <TableRow key={s.id} hover>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{s.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{s.email || 'No email'}</Typography>
                </TableCell>
                <TableCell>{s.contactName || '—'}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Phone size={14} />
                    <Typography variant="body2">{s.phone || '—'}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">RC: {s.registryNumber || '—'}</Typography>
                  <Typography variant="caption" color="text.secondary">NIF: {s.taxId || '—'}</Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography color={Number(s.balance) > 0 ? "error.main" : "success.main"} sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(s.balance)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button 
                      variant="contained" 
                      size="small" 
                      color="primary"
                      startIcon={<Plus size={14} />}
                      onClick={async () => {
                        try {
                          const res = await apiClient.get<ApiResponse<{ supplier: Supplier }>>(`/suppliers/${s.id}`);
                          setSelectedSupplier(res.data.data.supplier);
                          setStockDialogOpen(true);
                        } catch (err) {
                          console.error("Failed to load products");
                        }
                      }}
                    >
                      Stock IN
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small" 
                      startIcon={<Eye size={14} />}
                      onClick={async () => {
                        try {
                          const res = await apiClient.get<ApiResponse<{ supplier: Supplier }>>(`/suppliers/${s.id}`);
                          setSelectedSupplier(res.data.data.supplier);
                          setDetailsOpen(true);
                        } catch (err) {
                          console.error("Failed to load details");
                        }
                      }}
                    >
                      Info
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 'bold' }}>Supplier Information: {selectedSupplier?.name}</DialogTitle>
        <DialogContent dividers>
          {selectedSupplier && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Company Details</Typography>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <MapPin size={18} color="grey" />
                    <Typography variant="body2"><strong>Address:</strong> {selectedSupplier.address || 'N/A'}</Typography>
                  </Box>
                  <Typography variant="body2"><strong>Registry Number (RC):</strong> {selectedSupplier.registryNumber || '—'}</Typography>
                  <Typography variant="body2"><strong>Tax ID (NIF):</strong> {selectedSupplier.taxId || '—'}</Typography>
                  <Typography variant="body2"><strong>Deposit Date:</strong> {selectedSupplier.depositDate ? new Date(selectedSupplier.depositDate).toLocaleDateString() : '—'}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>Financial Status</Typography>
                <Paper sx={{ p: 2, bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.200' }}>
                  <Typography variant="subtitle2" color="text.secondary">Current Outstanding Debt</Typography>
                  <Typography variant="h4" color={Number(selectedSupplier.balance) > 0 ? "error.main" : "success.main"} sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(selectedSupplier.balance)}
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Receipt size={20} /> Recent Supplier Invoices
                </Typography>
                <List dense>
                  {selectedSupplier.supplierInvoices?.map((inv: SupplierInvoice) => (
                    <ListItem key={inv.id} divider sx={{ px: 0 }}>
                      <ListItemText 
                        primary={`Invoice #${inv.invoiceNumber}`} 
                        secondary={`Date: ${new Date(inv.createdAt).toLocaleDateString()} | Due: ${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : 'N/A'}`} 
                      />
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Typography variant="body1" fontWeight="bold">{formatCurrency(inv.totalAmount)}</Typography>
                        <Chip size="small" label={inv.status.toUpperCase()} color={inv.status === 'paid' ? 'success' : 'warning'} />
                      </Stack>
                    </ListItem>
                  ))}
                  {(!selectedSupplier.supplierInvoices || selectedSupplier.supplierInvoices.length === 0) && (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No invoice records found for this supplier.</Typography>
                  )}
                </List>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailsOpen(false)} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={stockDialogOpen} onClose={() => setStockDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 'bold' }}>Add Stock from Supplier: {selectedSupplier?.name}</DialogTitle>
        <DialogContent dividers>
          {selectedSupplier && (
            <Stack spacing={3}>
              <FormControl fullWidth>
                <InputLabel>Select Product</InputLabel>
                <Select
                  label="Select Product"
                  value={selectedProduct?.id || ''}
                  onChange={(e) => {
                    const p = selectedSupplier.products?.find(prod => prod.id === e.target.value);
                    setSelectedProduct(p || null);
                  }}
                >
                  {selectedSupplier.products?.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name} (Current: {p.stockQuantity})
                    </MenuItem>
                  ))}
                  {(!selectedSupplier.products || selectedSupplier.products.length === 0) && (
                    <MenuItem disabled>No products linked to this supplier</MenuItem>
                  )}
                </Select>
              </FormControl>

              {selectedProduct && (
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Quantity to Add"
                    type="number"
                    value={stockAmount}
                    onChange={(e) => setStockAmount(Math.max(0, Number(e.target.value)))}
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    This will increase the stock of "{selectedProduct.name}" by {stockAmount}.
                  </Typography>
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setStockDialogOpen(false)} color="inherit">Cancel</Button>
          <Button 
            variant="contained" 
            color="primary"
            disabled={!selectedProduct || stockAmount <= 0}
            startIcon={<Plus size={18} />}
            onClick={async () => {
              if (!selectedProduct) return;
              try {
                const newQuantity = Number(selectedProduct.stockQuantity) + Number(stockAmount);
                await apiClient.put(`/products/${selectedProduct.id}`, { stockQuantity: newQuantity });
                await apiClient.post('/stock-movements', {
                  productId: selectedProduct.id,
                  quantity: Number(stockAmount),
                  movementType: 'in'
                });
                setStockDialogOpen(false);
                setSelectedProduct(null);
                setStockAmount(0);
                fetchSuppliers();
              } catch (err) {
                console.error("Failed to update stock");
              }
            }}
          >
            Add to Stock
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
