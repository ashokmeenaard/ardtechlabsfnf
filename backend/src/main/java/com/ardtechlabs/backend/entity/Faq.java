package com.ardtechlabs.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "faqs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Faq {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Question is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String question;

    @NotBlank(message = "Answer is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String answer;

    private Integer sortOrder;

    private Boolean active;
}
