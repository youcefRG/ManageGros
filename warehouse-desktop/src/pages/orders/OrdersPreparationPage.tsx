import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Stack, Chip, Dialog, DialogTitle, 
  DialogContent, DialogActions, List, ListItem, ListItemText, Divider
} from '@mui/material';
import { ClipboardList, CheckCircle, PackageCheck, Truck } from 'lucide-react';
import { apiClient } from '../../api/apiClient';
import type { Order } from '../../api/models';
import type { ApiResponse, Paginated } from '../../api/types';

export const OrdersPreparationPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedProduct] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchOrders = async () => {
    try {
      // Fetch only pending and preparing orders
      const response = await apiClient.get<ApiResponse<Paginated<Order>>>('/orders?limit=100');
      console.log('API Response (Orders):', response.data);
      const data = response.data.data;
      let items: Order[] = [];
      
      if (Array.isArray(data)) {
        items = data;
      } else if (data && Array.isArray(data.items)) {
        items = data.items;
      }

      const filtered = items.filter(o => 
        o.status === 'pending' || o.status === 'preparing' || o.status === 'prepared'
      );
      setOrders(filtered);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await apiClient.put(`/orders/${orderId}`, { status: newStatus });
      setDialogOpen(false);
      fetchOrders();
    } catch (err) {
      console.error('Failed to update order status', err);
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'pending':
        return <Chip label="PENDING" color="warning" size="small" sx={{ fontWeight: 'bold' }} />;
      case 'preparing':
        return <Chip label="PREPARING" color="info" size="small" sx={{ fontWeight: 'bold' }} />;
      case 'prepared':
        return <Chip label="PREPARED" sx={{ bgcolor: '#4caf50', color: 'white', fontWeight: 'bold' }} size="small" />;
      default:
        return <Chip label={status.toUpperCase()} size="small" />;
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Order Preparation
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <Chip icon={<ClipboardList size={16} />} label={`${orders.length} Orders to Process`} variant="outlined" color="primary" />
        </Stack>
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3, overflow: 'hidden' }}>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.100' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Order ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Client</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Items</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Date</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id} hover>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{order.id.substring(0, 8)}...</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{order.client?.name || 'Unknown Client'}</Typography>
                  <Typography variant="caption" color="text.secondary">{order.client?.phone || 'No phone'}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Chip label={order.items?.length || 0} size="small" variant="outlined" />
                </TableCell>
                <TableCell align="center">{getStatusChip(order.status)}</TableCell>
                <TableCell align="right">
                  {new Date(order.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                  {order.status === 'pending' ? (
                    <Button 
                      variant="contained" 
                      size="small" 
                      color="primary"
                      startIcon={<PackageCheck size={14} />}
                      onClick={() => handleUpdateStatus(order.id, 'preparing')}
                    >
                      Start Prep
                    </Button>
                  ) : order.status === 'preparing' ? (
                    <Button 
                      variant="contained" 
                      size="small" 
                      sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#45a049' } }}
                      startIcon={<CheckCircle size={14} />}
                      onClick={() => handleUpdateStatus(order.id, 'prepared')}
                    >
                      Finish Prep
                    </Button>
                  ) : (
                    <Button 
                      variant="outlined" 
                      size="small" 
                      color="info"
                      startIcon={<ClipboardList size={14} />}
                      onClick={() => {
                        setSelectedProduct(order);
                        setDialogOpen(true);
                      }}
                    >
                      Details
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 'bold' }}>Order Details: {selectedOrder?.id.substring(0, 8)}...</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">Client Info</Typography>
            <Typography variant="body1" fontWeight="bold">{selectedOrder?.client?.name}</Typography>
            <Typography variant="body2">{selectedOrder?.client?.address}</Typography>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>Items to Gather:</Typography>
          <List>
            {selectedOrder?.items?.map((item, idx) => (
              <React.Fragment key={item.id}>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText 
                    primary={item.product?.name || `Product ID: ${item.productId}`}
                    secondary={`Quantity: ${item.quantity}`}
                    primaryTypographyProps={{ fontWeight: 500 }}
                  />
                  <Chip 
                    label={item.product?.stockQuantity ? `${item.product.stockQuantity} in stock` : 'Check stock'} 
                    color={item.product?.stockQuantity && item.product.stockQuantity >= item.quantity ? 'success' : 'warning'}
                    variant="outlined" 
                    size="small" 
                  />
                </ListItem>
                {idx < (selectedOrder.items?.length || 0) - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, justifyContent: 'space-between' }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Close</Button>
          <Stack direction="row" spacing={2}>
            {selectedOrder?.status === 'pending' && (
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<PackageCheck size={18} />}
                onClick={() => handleUpdateStatus(selectedOrder.id, 'preparing')}
              >
                Start Preparation
              </Button>
            )}
            {selectedOrder?.status === 'preparing' && (
              <Button 
                variant="contained" 
                sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#45a049' } }}
                startIcon={<CheckCircle size={18} />}
                onClick={() => handleUpdateStatus(selectedOrder.id, 'prepared')}
              >
                Mark as Prepared
              </Button>
            )}
          </Stack>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
