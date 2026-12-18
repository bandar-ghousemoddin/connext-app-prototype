package com.bandar.connext.service;
import com.bandar.connext.dto.Dtos.FareQuoteResponse;
import com.bandar.connext.model.ServiceOffering;
import org.springframework.stereotype.Service;
/**
 * Fare engine: base fare + per-km distance fare + platform fee + 5% GST - welcome discount.
 * Same transparent breakup Porter and Rapido show before confirming.
 */
@Service
public class FareService {
    static final double PLATFORM_FEE = 12.0;
    static final double GST_RATE = 0.05;
    static final double WELCOME_DISCOUNT = 30.0;
    public FareQuoteResponse quote(ServiceOffering s, double distanceKm) {
        double distanceFare = round(s.getPerKmRate() * distanceKm);
        double gst = round((s.getBaseFare() + distanceFare) * GST_RATE);
        double total = Math.max(0, round(s.getBaseFare() + distanceFare + PLATFORM_FEE + gst - WELCOME_DISCOUNT));
        return new FareQuoteResponse(s.getCode(), distanceKm, s.getBaseFare(), distanceFare,
                PLATFORM_FEE, gst, WELCOME_DISCOUNT, total);
    }
    static double round(double v) { return Math.round(v * 100.0) / 100.0; }
}
