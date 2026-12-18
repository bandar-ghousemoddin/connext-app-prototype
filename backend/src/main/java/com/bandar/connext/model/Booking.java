package com.bandar.connext.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;
/** A customer booking with its full fare breakup and assigned partner. */
@Entity @Table(name = "bookings")
public class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String bookingCode;
    @ManyToOne(optional = false) private ServiceOffering service;
    @Column(nullable = false) private String pickupLocation;
    @Column(nullable = false) private String dropLocation;
    @Column(nullable = false) private double distanceKm;
    @Column(nullable = false) private double baseFare;
    @Column(nullable = false) private double distanceFare;
    @Column(nullable = false) private double platformFee;
    @Column(nullable = false) private double gst;
    @Column(nullable = false) private double discount;
    @Column(nullable = false) private double totalFare;
    @Column(nullable = false) private String paymentMethod;   // UPI | Card | Cash | Connext Wallet
    @Enumerated(EnumType.STRING) @Column(nullable = false) private BookingStatus status;
    private String partnerName; private Double partnerRating; private String partnerVehicleNumber;
    private String otp;
    @Column(nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    protected Booking() {}
    public Booking(String bookingCode, ServiceOffering service, String pickup, String drop, double distanceKm,
                   double baseFare, double distanceFare, double platformFee, double gst, double discount,
                   double totalFare, String paymentMethod) {
        this.bookingCode = bookingCode; this.service = service; this.pickupLocation = pickup;
        this.dropLocation = drop; this.distanceKm = distanceKm; this.baseFare = baseFare;
        this.distanceFare = distanceFare; this.platformFee = platformFee; this.gst = gst;
        this.discount = discount; this.totalFare = totalFare; this.paymentMethod = paymentMethod;
        this.status = BookingStatus.ASSIGNED;
    }
    public void assignPartner(String name, double rating, String vehicleNumber, String otp) {
        this.partnerName = name; this.partnerRating = rating; this.partnerVehicleNumber = vehicleNumber; this.otp = otp;
    }
    public void setStatus(BookingStatus status) { this.status = status; }
    public Long getId() { return id; } public String getBookingCode() { return bookingCode; }
    public ServiceOffering getService() { return service; }
    public String getPickupLocation() { return pickupLocation; } public String getDropLocation() { return dropLocation; }
    public double getDistanceKm() { return distanceKm; } public double getBaseFare() { return baseFare; }
    public double getDistanceFare() { return distanceFare; } public double getPlatformFee() { return platformFee; }
    public double getGst() { return gst; } public double getDiscount() { return discount; }
    public double getTotalFare() { return totalFare; } public String getPaymentMethod() { return paymentMethod; }
    public BookingStatus getStatus() { return status; } public String getPartnerName() { return partnerName; }
    public Double getPartnerRating() { return partnerRating; }
    public String getPartnerVehicleNumber() { return partnerVehicleNumber; }
    public String getOtp() { return otp; } public LocalDateTime getCreatedAt() { return createdAt; }
}
