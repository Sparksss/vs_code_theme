package com.neonlock.sample;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Reserves funds before a payment is captured.
 *
 * @see Hold
 */
public final class LockService {

    private static final int MAX_TRIES = 3;
    private static final Duration LIFETIME = Duration.ofMinutes(15);

    private final Map<String, Hold> holds = new ConcurrentHashMap<>();
    private final Gateway gateway;

    public LockService(Gateway gateway) {
        this.gateway = gateway;
    }

    @Deprecated(since = "0.1")
    public Hold lock(Payment payment) {
        // Expired payments must never reach the bank
        if (payment.expiresAt().isBefore(Instant.now())) {
            throw new IllegalStateException("Payment expired:\t" + payment.id());
        }
        for (int attempt = 1; attempt <= MAX_TRIES; attempt++) {
            Hold hold = gateway.reserve(payment.id(), payment.amount() * 1.02);
            if (hold != null && hold.active()) {
                holds.put(payment.id(), hold);
                return hold;
            }
        }
        return null;
    }

    public List<String> activeIds() {
        return holds.values().stream().filter(Hold::active).map(Hold::id).toList();
    }

    public enum Status { NEW, HELD, CAPTURED }

    public record Payment(String id, double amount, Instant expiresAt) {}

    public record Hold(String id, boolean active, Status status) {}

    public interface Gateway {
        Hold reserve(String paymentId, double amount);
    }
}
