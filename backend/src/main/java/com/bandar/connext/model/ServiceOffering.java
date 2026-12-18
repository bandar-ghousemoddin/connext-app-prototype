package com.bandar.connext.model;
import jakarta.persistence.*;
/** One bookable vehicle option in the catalogue (e.g. Mini Truck, Bike Taxi). */
@Entity @Table(name = "service_offerings")
public class ServiceOffering {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String code;      // e.g. mini-truck
    @Column(nullable = false) private String category;                  // goods | bike | auto | cab
    @Column(nullable = false) private String name;
    @Column(nullable = false) private String capacity;                  // "Up to 750 kg" / "1 passenger"
    @Column(nullable = false) private double baseFare;
    @Column(nullable = false) private double perKmRate;
    @Column(nullable = false) private int etaMinutes;
    protected ServiceOffering() {}
    public ServiceOffering(String code, String category, String name, String capacity,
                           double baseFare, double perKmRate, int etaMinutes) {
        this.code = code; this.category = category; this.name = name; this.capacity = capacity;
        this.baseFare = baseFare; this.perKmRate = perKmRate; this.etaMinutes = etaMinutes;
    }
    public Long getId() { return id; } public String getCode() { return code; }
    public String getCategory() { return category; } public String getName() { return name; }
    public String getCapacity() { return capacity; } public double getBaseFare() { return baseFare; }
    public double getPerKmRate() { return perKmRate; } public int getEtaMinutes() { return etaMinutes; }
}
