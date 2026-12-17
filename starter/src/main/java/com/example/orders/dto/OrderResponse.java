package com.example.orders.dto;

import com.example.orders.domain.Order;
import com.example.orders.domain.OrderStatus;

public record OrderResponse(Long id, OrderStatus status, int itemCount) {
    public static OrderResponse from(Order order) {
        return new OrderResponse(order.getId(), order.getStatus(), order.getItems().size());
    }
}
