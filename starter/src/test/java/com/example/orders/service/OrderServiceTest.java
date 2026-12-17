package com.example.orders.service;

import com.example.orders.domain.Order.OrderItem;
import com.example.orders.domain.OrderStatus;
import com.example.orders.dto.CreateOrderRequest;
import com.example.orders.repository.OrderRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
class OrderServiceTest {
    @Test
    void rollbackOnLogFailure(@Autowired OrderService service, @Autowired OrderRepository orders) {
        var order = service.create(new CreateOrderRequest(List.of(new OrderItem("tea", 2))));
        Long id = order.getId();

        assertThatThrownBy(() -> service.updateStatusAndLog(id, OrderStatus.CANCELLED))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("log failure");

        assertThat(orders.findById(id).orElseThrow().getStatus()).isEqualTo(OrderStatus.PENDING);
    }
}
