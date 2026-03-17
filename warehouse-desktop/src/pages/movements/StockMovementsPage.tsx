import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Stack, Chip 
} from '@mui/material';
import { History, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';
import { apiClient } from '../../api/apiClient';
import type { StockMovement } from '../../api/models';
import type { ApiResponse, Paginated } from '../../api/types';

export const StockMovementsPage: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);

  const fetchMovements = async () => {
    try {
      const response = await apiClient.get<ApiResponse<Paginated<StockMovement>>>('/stock-movements?limit=100');
      console.log('API Response (Movements):', response.data);
      const data = response.data.data;
      if (Array.isArray(data)) {
        setMovements(data);
      } else if (data && Array.isArray(data.items)) {
        setMovements(data.items);
      } else {
        setMovements([]);
      }
    } catch (err) {
      console.error('Failed to fetch stock movements', err);
    }
  };

  useEffect(() => {
    fetchMovements();
  }, []);

  const getMovementChip = (type: string) => {
    switch (type) {
      case 'in':
        return <Chip icon={<ArrowUpRight size={14} />} label="STOCK IN" color="success" size="small" sx={{ fontWeight: 'bold' }} />;
      case 'out':
        return <Chip icon={<ArrowDownRight size={14} />} label="STOCK OUT" color="error" size="small" sx={{ fontWeight: 'bold' }} />;
      default:
        return <Chip icon={<RefreshCw size={14} />} label="ADJUSTMENT" color="primary" size="small" sx={{ fontWeight: 'bold' }} />;
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Stock Movements
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <Chip icon={<History size={16} />} label="Full Audit Trail" variant="outlined" color="primary" />
        </Stack>
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3, overflow: 'hidden' }}>
        <Table stickyHeader sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.100' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Operation Type</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Responsible</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Date & Time</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movements.map((movement) => (
              <TableRow key={movement.id} hover>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{movement.product?.name || 'Deleted Product'}</Typography>
                  <Typography variant="caption" color="text.secondary">{movement.productId}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: movement.movementType === 'in' ? 'success.main' : movement.movementType === 'out' ? 'error.main' : 'primary.main' }}>
                    {movement.movementType === 'out' ? '-' : '+'}{movement.quantity}
                  </Typography>
                </TableCell>
                <TableCell align="center">{getMovementChip(movement.movementType)}</TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                    <Typography variant="body2">{movement.user?.name || 'System'}</Typography>
                  </Stack>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2">{new Date(movement.createdAt).toLocaleDateString()}</Typography>
                  <Typography variant="caption" color="text.secondary">{new Date(movement.createdAt).toLocaleTimeString()}</Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
