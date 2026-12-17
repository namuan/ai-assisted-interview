package com.example.orders.service;

import com.example.orders.domain.Order;
import com.example.orders.domain.OrderStatus;
import com.example.orders.dto.CreateOrderRequest;
import com.example.orders.exception.OrderNotFoundException;
import com.example.orders.repository.OrderRepository;
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final OrderRepository repo;
    private final StatusLogRepository logRepo;

    public OrderService(OrderRepository repo, StatusLogRepository logRepo) {
        this.repo = repo;
        this.logRepo = logRepo;
    }

    public Order create(CreateOrderRequest request) {
        return repo.save(new Order(request.items()));
    }

    public Order updateStatusAndLog(Long id, OrderStatus next) {
        Order order = repo.findById(id).orElseThrow(OrderNotFoundException::new);
        order.setStatus(next);
        repo.save(order);
        logStatusChange(order);
        return order;
    }

    @Transactional
    private void logStatusChange(Order order) {
        logRepo.save(new StatusLog(order.getId(), order.getStatus()));
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalStateException("log failure");
        }
    }
}

interface StatusLogRepository extends JpaRepository<StatusLog, Long> {}

@Entity
class StatusLog {
    @Id @GeneratedValue
    private Long id;
    private Long orderId;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    protected StatusLog() {}

    StatusLog(Long orderId, OrderStatus status) {
        this.orderId = orderId;
        this.status = status;
    }
}
