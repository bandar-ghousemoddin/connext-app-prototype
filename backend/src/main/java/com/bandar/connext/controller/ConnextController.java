package com.bandar.connext.controller;
import com.bandar.connext.dto.Dtos.*;
import com.bandar.connext.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
/** REST API consumed by the React frontend. */
@RestController
@RequestMapping("/api")
public class ConnextController {
    private final BookingService service;
    public ConnextController(BookingService service) { this.service = service; }
    @GetMapping("/services") public List<ServiceResponse> services() { return service.catalogue(); }
    @PostMapping("/fare/quote") public FareQuoteResponse quote(@Valid @RequestBody FareQuoteRequest req) {
        return service.quote(req);
    }
    @PostMapping("/bookings") @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse create(@Valid @RequestBody CreateBookingRequest req) { return service.create(req); }
    @GetMapping("/bookings") public List<BookingResponse> bookings() { return service.list(); }
    @GetMapping("/bookings/{id}") public BookingResponse booking(@PathVariable Long id) { return service.get(id); }
    @PatchMapping("/bookings/{id}/advance") public BookingResponse advance(@PathVariable Long id) {
        return service.advance(id);
    }
    @PatchMapping("/bookings/{id}/cancel") public BookingResponse cancel(@PathVariable Long id) {
        return service.cancel(id);
    }
}
