import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Stack, Chip, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, MenuItem
} from '@mui/material';
import { Truck, CheckCircle, Play, Package } from 'lucide-react';
import { apiClient } from '../../api/apiClient';
import type { Delivery, User, Order } from '../../api/models';
import type { ApiResponse, Paginated } from '../../api/types';

export const DeliveriesPage: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [workers, setWorkers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ orderId: '', workerId: '', vehicle: '' });

  const fetchData = async () => {
    try {
      const [delRes, workerRes, orderRes] = await Promise.all([
        apiClient.get<ApiResponse<Paginated<Delivery>>>('/deliveries?limit=100'),
        apiClient.get<ApiResponse<Paginated<User>>>('/users?limit=100'),
        apiClient.get<ApiResponse<Paginated<Order>>>('/orders?limit=100')
      ]);

      const delData = delRes.data.data;
      setDeliveries(Array.isArray(delData) ? delData : delData.items || []);

      const workerData = workerRes.data.data;
      const allUsers = Array.isArray(workerData) ? workerData : workerData.items || [];
      setWorkers(allUsers.filter(u => u.role === 'delivery_worker'));

      const orderData = orderRes.data.data;
      const allOrders = Array.isArray(orderData) ? orderData : orderData.items || [];
      // Only orders that are 'prepared' (finished preparation) can be assigned
      setOrders(allOrders.filter(o => o.status === 'prepared'));
    } catch (err) {
      console.error('Failed to fetch deliveries data', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async () => {
    try {
      await apiClient.post('/deliveries/assign', newAssignment);
      setAssignOpen(false);
      setNewAssignment({ orderId: '', workerId: '', vehicle: '' });
      fetchData();
    } catch (err) {
      console.error('Failed to assign delivery', err);
    }
  };

  const handleStatusUpdate = async (id: string, action: 'start' | 'complete') => {
    try {
      await apiClient.post(`/deliveries/${action}/${id}`);
      fetchData();
    } catch (err) {
      console.error(`Failed to ${action} delivery`, err);
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'assigned': return <Chip label="ASSIGNED" color="primary" size="small" />;
      case 'on_the_way': return <Chip label="ON THE WAY" color="warning" size="small" />;
      case 'delivered': return <Chip label="DELIVERED" color="success" size="small" />;
      case 'failed': return <Chip label="FAILED" color="error" size="small" />;
      default: return <Chip label={status.toUpperCase()} size="small" />;
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Delivery Management</Typography>
        <Button 
          variant="contained" 
          startIcon={<Truck size={18} />} 
          onClick={() => setAssignOpen(true)}
        >
          Assign New Delivery
        </Button>
      </Stack>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#f0f0f0' }}>
            <TableRow>
              <TableCell><strong>Order ID</strong></TableCell>
              <TableCell><strong>Worker</strong></TableCell>
              <TableCell><strong>Vehicle</strong></TableCell>
              <TableCell align="center"><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Started At</strong></TableCell>
              <TableCell align="center"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {deliveries.map((delivery) => (
              <TableRow key={delivery.id} hover>
                <TableCell>{delivery.orderId}</TableCell>
                <TableCell>{delivery.worker?.name || delivery.workerId}</TableCell>
                <TableCell>{delivery.vehicle || 'N/A'}</TableCell>
                <TableCell align="center">{getStatusChip(delivery.deliveryStatus)}</TableCell>
                <TableCell align="right">
                  {delivery.startedAt ? new Date(delivery.startedAt).toLocaleString() : '-'}
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    {delivery.deliveryStatus === 'assigned' && (
                      <Button 
                        size="small" 
                        color="warning" 
                        variant="outlined"
                        startIcon={<Play size={14} />}
                        onClick={() => handleStatusUpdate(delivery.id, 'start')}
                      >
                        Start
                      </Button>
                    )}
                    {delivery.deliveryStatus === 'on_the_way' && (
                      <Button 
                        size="small" 
                        color="success" 
                        variant="contained"
                        startIcon={<CheckCircle size={14} />}
                        onClick={() => handleStatusUpdate(delivery.id, 'complete')}
                      >
                        Complete
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)}>
        <DialogTitle>Assign New Delivery</DialogTitle>
        <DialogContent sx={{ minWidth: 400 }}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              fullWidth
              label="Order"
              value={newAssignment.orderId}
              onChange={(e) => setNewAssignment({ ...newAssignment, orderId: e.target.value })}
            >
              {orders.map(o => (
                <MenuItem key={o.id} value={o.id}>
                  Order #{o.id.substring(0, 8)} ({o.client?.name})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Delivery Worker"
              value={newAssignment.workerId}
              onChange={(e) => setNewAssignment({ ...newAssignment, workerId: e.target.value })}
            >
              {workers.map(w => (
                <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Vehicle (Optional)"
              value={newAssignment.vehicle}
              onChange={(e) => setNewAssignment({ ...newAssignment, vehicle: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleAssign}
            disabled={!newAssignment.orderId || !newAssignment.workerId}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
