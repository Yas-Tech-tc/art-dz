import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ORDERS_STORAGE_KEY = "artdz:orders";

export const loadOrders = createAsyncThunk("orders/loadOrders", async () => {
  const saved = await AsyncStorage.getItem(ORDERS_STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
});

export const addOrderAndSave = createAsyncThunk(
  "orders/addOrderAndSave",
  async (newOrder, { getState }) => {
    const currentOrders = getState().orders?.items ?? [];
    const updatedOrders = [newOrder, ...currentOrders];
    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    return updatedOrders;
  }
);

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    items: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addOrderAndSave.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export default ordersSlice.reducer;
