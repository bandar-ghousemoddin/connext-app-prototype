package com.bandar.connext;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
/** End-to-end API tests against H2: catalogue, fare quote, booking lifecycle. */
@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class ConnextApiIntegrationTest {
    @Autowired MockMvc mvc;
    private String createBooking() throws Exception {
        String body = mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content("""
                {"pickupLocation":"Koramangala","dropLocation":"Indiranagar","serviceCode":"mini-truck",
                 "distanceKm":10,"paymentMethod":"UPI"}"""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ASSIGNED"))
                .andExpect(jsonPath("$.otp").isNotEmpty())
                .andExpect(jsonPath("$.partnerName").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        return body.replaceAll(".*\"id\":(\\d+).*", "$1");
    }
    @Test void catalogueIsSeeded() throws Exception {
        mvc.perform(get("/api/services")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(10))
                .andExpect(jsonPath("$[?(@.code=='tata-407')]").exists());
    }
    @Test void fareQuoteBreakupIsCorrect() throws Exception {
        // Mini Truck 10 km: base 299 + 280 distance + 12 platform + 28.95 GST - 30 discount = 589.95
        mvc.perform(post("/api/fare/quote").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"serviceCode\":\"mini-truck\",\"distanceKm\":10}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.distanceFare").value(280.0))
                .andExpect(jsonPath("$.gst").value(28.95))
                .andExpect(jsonPath("$.totalFare").value(589.95));
    }
    @Test void bookingAdvancesThroughLifecycleToCompleted() throws Exception {
        String id = createBooking();
        for (String expected : new String[]{"ARRIVING", "ARRIVED", "IN_PROGRESS", "COMPLETED"})
            mvc.perform(patch("/api/bookings/" + id + "/advance")).andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value(expected));
        mvc.perform(patch("/api/bookings/" + id + "/advance")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/bookings/" + id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));
        mvc.perform(get("/api/bookings")).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id==" + id + ")]").exists());
    }
    @Test void bookingCanBeCancelledBeforeTripStarts() throws Exception {
        String id = createBooking();
        mvc.perform(patch("/api/bookings/" + id + "/cancel")).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }
    @Test void samePickupAndDropIsRejected() throws Exception {
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content("""
                {"pickupLocation":"Hebbal","dropLocation":"Hebbal","serviceCode":"bike-std",
                 "distanceKm":5,"paymentMethod":"Cash"}"""))
                .andExpect(status().isBadRequest());
    }
    @Test void unknownServiceReturns404() throws Exception {
        mvc.perform(post("/api/fare/quote").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"serviceCode\":\"rocket\",\"distanceKm\":5}"))
                .andExpect(status().isNotFound());
    }
}
