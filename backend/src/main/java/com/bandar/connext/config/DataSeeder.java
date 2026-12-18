package com.bandar.connext.config;
import com.bandar.connext.model.ServiceOffering;
import com.bandar.connext.repository.ServiceOfferingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;
/** Seeds the vehicle catalogue (Porter goods vehicles + Rapido ride options) on first start. */
@Component
public class DataSeeder implements CommandLineRunner {
    private final ServiceOfferingRepository services;
    public DataSeeder(ServiceOfferingRepository services) { this.services = services; }
    @Override public void run(String... args) {
        if (services.count() > 0) return;
        services.saveAll(List.of(
                new ServiceOffering("parcel-bike", "goods", "Two-Wheeler Parcel", "Up to 20 kg", 49, 12, 8),
                new ServiceOffering("mini-truck", "goods", "Mini Truck", "Up to 750 kg", 299, 28, 15),
                new ServiceOffering("pickup-8ft", "goods", "Pickup 8 ft", "Up to 1.25 ton", 449, 36, 20),
                new ServiceOffering("tata-407", "goods", "Tata 407", "Up to 2.5 ton", 799, 52, 30),
                new ServiceOffering("bike-std", "bike", "Bike", "1 passenger", 25, 9, 3),
                new ServiceOffering("bike-premium", "bike", "Bike Premium", "1 passenger, newer bikes", 40, 13, 5),
                new ServiceOffering("auto-std", "auto", "Auto Rickshaw", "Up to 3 passengers", 35, 15, 4),
                new ServiceOffering("cab-mini", "cab", "Cab Mini", "Up to 4 passengers", 80, 18, 6),
                new ServiceOffering("cab-sedan", "cab", "Cab Sedan", "Up to 4 passengers, extra legroom", 110, 22, 7),
                new ServiceOffering("cab-xl", "cab", "Cab XL", "Up to 6 passengers", 160, 28, 9)));
    }
}
