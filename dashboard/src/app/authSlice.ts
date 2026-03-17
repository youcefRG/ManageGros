import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../api/apiClient";
import type { ApiResponse } from "../api/types";
import { clearToken, getToken, setToken } from "../utils/tokenStorage";

export type User = {
  id: string;
  name: string;
  phone: string;
  role: "admin" | "stock_manager" | "delivery_worker";
  createdAt: string;
};

type AuthState = {
  token: string | null;
  user: User | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
};

const initialState: AuthState = {
  token: getToken(),
  user: null,
  status: "idle",
  error: null
};

export const login = createAsyncThunk(
  "auth/login",
  async (input: { phone: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post<ApiResponse<{ token: string; user: User }>>("/auth/login", input);
      const { user, token } = res.data.data;

      if (user.role !== "admin") {
        return rejectWithValue("Access denied: Only administrators can access the dashboard.");
      }

      return { user, token };
    } catch (err: any) {
      const message = err?.response?.data?.message ?? "Login failed";
      return rejectWithValue(message);
    }
  }
);

export const fetchMe = createAsyncThunk("auth/me", async (_, { rejectWithValue }) => {
  try {
    const res = await apiClient.get<ApiResponse<{ user: User }>>("/auth/me");
    const user = res.data.data.user;

    if (user.role !== "admin") {
      clearToken();
      return rejectWithValue("Access denied: Only administrators can access the dashboard.");
    }

    return user;
  } catch (err: any) {
    const message = err?.response?.data?.message ?? "Failed to load user";
    return rejectWithValue(message);
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.status = "idle";
      state.error = null;
      clearToken();
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "idle";
        state.token = action.payload.token;
        state.user = action.payload.user;
        setToken(action.payload.token);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as string) ?? "Login failed";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.user = null;
        state.token = null;
        state.status = "failed";
        state.error = (action.payload as string) ?? "Session expired";
        clearToken();
      });
  }
});

export const { logout } = authSlice.actions;
export const authReducer = authSlice.reducer;

