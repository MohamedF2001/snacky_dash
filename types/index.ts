export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export type Category = {
  id: string;
  name: string;
  description?: string;
  productCount: number;
};

export type Product = {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  categoryId: string;
  stock: number;
  active: boolean;
};

export type Order = {
  id: string;
  customerName: string;
  customerPhone?: string;
  items: Array<{ productId: string; quantity: number; unitPrice: number }>;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type Promotion = {
  id: string;
  title: string;
  code: string;
  discountPercent: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
};
