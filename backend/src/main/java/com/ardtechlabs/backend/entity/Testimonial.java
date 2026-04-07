package com.ardtechlabs.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "testimonials")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Testimonial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Testimonial text is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String text;

    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;

    private String role;

    private Boolean featured;

    private Integer sortOrder;

    private Boolean active;
}
