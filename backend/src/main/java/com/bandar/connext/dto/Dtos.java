package com.bandar.connext.dto;
import com.bandar.connext.model.Booking;
import com.bandar.connext.model.ServiceOffering;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
/** Request/response records for the REST API. */
public final class Dtos {
    private Dtos() {}
    public record ServiceResponse(String code, String category, String name, String capacity,
                                  double baseFare, double perKmRate, int etaMinutes) {
        public static ServiceResponse from(ServiceOffering s) {
            return new ServiceResponse(s.getCode(), s.getCategory(), s.getName(), s.getCapacity(),
                    s.getBaseFare(), s.getPerKmRate(), s.getEtaMinutes());
        }
    }
    public record FareQuoteRequest(@NotBlank String serviceCode,
                                   @DecimalMin("0.1") @DecimalMax("500") double distanceKm) {}
    public record FareQuoteResponse(String serviceCode, double distanceKm, double baseFare, double distanceFare,
                                    double platformFee, double gst, double discount, double totalFare) {}
    public record CreateBookingRequest(@NotBlank String pickupLocation, @NotBlank String dropLocation,
                                       @NotBlank String serviceCode,
                                       @DecimalMin("0.1") @DecimalMax("500") double distanceKm,
                                       @NotBlank String paymentMethod) {}
    public record BookingResponse(Long id, String bookingCode, String serviceCode, String serviceName,
                                  String category, String pickupLocation, String dropLocation, double distanceKm,
                                  double baseFare, double distanceFare, double platformFee, double gst,
                                  double discount, double totalFare, String paymentMethod, String status,
                                  String partnerName, Double partnerRating, String partnerVehicleNumber,
                                  String otp, LocalDateTime createdAt) {
        public static BookingResponse from(Booking b) {
            return new BookingResponse(b.getId(), b.getBookingCode(), b.getService().getCode(),
                    b.getService().getName(), b.getService().getCategory(), b.getPickupLocation(),
                    b.getDropLocation(), b.getDistanceKm(), b.getBaseFare(), b.getDistanceFare(),
                    b.getPlatformFee(), b.getGst(), b.getDiscount(), b.getTotalFare(), b.getPaymentMethod(),
                    b.getStatus().name(), b.getPartnerName(), b.getPartnerRating(),
                    b.getPartnerVehicleNumber(), b.getOtp(), b.getCreatedAt());
        }
    }
    public record ErrorResponse(String error, String message) {}
}
