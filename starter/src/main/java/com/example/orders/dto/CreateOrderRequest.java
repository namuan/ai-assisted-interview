package com.example.orders.dto;

import com.example.orders.domain.Order.OrderItem;
import java.util.List;

public record CreateOrderRequest(List<OrderItem> items) {}
