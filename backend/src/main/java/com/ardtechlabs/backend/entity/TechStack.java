package com.ardtechlabs.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "tech_stacks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TechStack {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Label is required")
    @Column(nullable = false)
    private String label;

    @NotBlank(message = "Items are required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String items;

    private Integer sortOrder;

    private Boolean active;
}
