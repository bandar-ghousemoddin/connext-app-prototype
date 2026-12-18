package com.bandar.connext.service;
import com.bandar.connext.dto.Dtos.*;
import com.bandar.connext.exception.ApiExceptions.*;
import com.bandar.connext.model.*;
import com.bandar.connext.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
/** Booking lifecycle: create (partner + OTP assigned), advance tracking, cancel. */
@Service
public class BookingService {
    private record Partner(String name, double rating, String vehicleNumber) {}
    private static final List<Partner> PARTNERS = List.of(
            new Partner("Ramesh Kumar", 4.8, "KA 05 MN 4821"),
            new Partner("Suresh Yadav", 4.7, "KA 03 AB 7714"),
            new Partner("Imran Sheikh", 4.9, "KA 51 CD 2093"),
            new Partner("Venkatesh R", 4.6, "KA 02 EF 9056"));
    private final BookingRepository bookings;
    private final ServiceOfferingRepository services;
    private final FareService fares;
    public BookingService(BookingRepository bookings, ServiceOfferingRepository services, FareService fares) {
        this.bookings = bookings; this.services = services; this.fares = fares;
    }
    public List<ServiceResponse> catalogue() {
        return services.findAll().stream().map(ServiceResponse::from).toList();
    }
    public FareQuoteResponse quote(FareQuoteRequest req) {
        return fares.quote(service(req.serviceCode()), req.distanceKm());
    }
    @Transactional
    public BookingResponse create(CreateBookingRequest req) {
        if (req.pickupLocation().trim().equalsIgnoreCase(req.dropLocation().trim()))
            throw new BadRequestException("Pickup and drop locations must be different");
        ServiceOffering service = service(req.serviceCode());
        FareQuoteResponse fare = fares.quote(service, req.distanceKm());
        Booking booking = new Booking("CNX" + System.currentTimeMillis() % 100_000_000, service,
                req.pickupLocation(), req.dropLocation(), req.distanceKm(), fare.baseFare(), fare.distanceFare(),
                fare.platformFee(), fare.gst(), fare.discount(), fare.totalFare(), req.paymentMethod());
        Partner partner = PARTNERS.get(ThreadLocalRandom.current().nextInt(PARTNERS.size()));
        booking.assignPartner(partner.name(), partner.rating(), partner.vehicleNumber(),
                String.valueOf(1000 + ThreadLocalRandom.current().nextInt(9000)));
        return BookingResponse.from(bookings.save(booking));
    }
    public List<BookingResponse> list() {
        return bookings.findAllByOrderByCreatedAtDesc().stream().map(BookingResponse::from).toList();
    }
    public BookingResponse get(Long id) { return BookingResponse.from(find(id)); }
    /** Move tracking one step: ASSIGNED -> ARRIVING -> ARRIVED -> IN_PROGRESS -> COMPLETED. */
    @Transactional
    public BookingResponse advance(Long id) {
        Booking b = find(id);
        b.setStatus(switch (b.getStatus()) {
            case ASSIGNED -> BookingStatus.ARRIVING;
            case ARRIVING -> BookingStatus.ARRIVED;
            case ARRIVED -> BookingStatus.IN_PROGRESS;
            case IN_PROGRESS -> BookingStatus.COMPLETED;
            case COMPLETED, CANCELLED -> throw new BadRequestException("Booking is already " + b.getStatus());
        });
        return BookingResponse.from(bookings.save(b));
    }
    /** Cancellation is allowed until the trip starts, like Porter/Rapido. */
    @Transactional
    public BookingResponse cancel(Long id) {
        Booking b = find(id);
        if (b.getStatus() == BookingStatus.IN_PROGRESS || b.getStatus() == BookingStatus.COMPLETED
                || b.getStatus() == BookingStatus.CANCELLED)
            throw new BadRequestException("Booking cannot be cancelled in status " + b.getStatus());
        b.setStatus(BookingStatus.CANCELLED);
        return BookingResponse.from(bookings.save(b));
    }
    private Booking find(Long id) {
        return bookings.findById(id).orElseThrow(() -> new NotFoundException("Booking " + id + " not found"));
    }
    private ServiceOffering service(String code) {
        return services.findByCode(code).orElseThrow(() -> new NotFoundException("Service " + code + " not found"));
    }
}
