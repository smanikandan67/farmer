package com.farmer.controller;

import com.farmer.model.Mandi;
import com.farmer.repository.MandiRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/mandis")
public class MandiController {

    private final MandiRepository mandiRepository;

    public MandiController(MandiRepository mandiRepository) {
        this.mandiRepository = mandiRepository;
    }

    @GetMapping
    public ResponseEntity<List<Mandi>> getAll() {
        return ResponseEntity.ok(mandiRepository.findAll());
    }

    @GetMapping("/district/{district}")
    public ResponseEntity<List<Mandi>> getByDistrict(@PathVariable String district) {
        return ResponseEntity.ok(mandiRepository.findByDistrict(district));
    }

    @PostMapping
    public ResponseEntity<?> add(@RequestBody Mandi mandi) {
        try {
            return ResponseEntity.ok(mandiRepository.save(mandi));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Mandi mandi) {
        try {
            Mandi existing = mandiRepository.findById(id).orElse(null);
            if (existing == null) return ResponseEntity.badRequest().body("Mandi not found");
            existing.setName(mandi.getName());
            existing.setDistrict(mandi.getDistrict());
            existing.setState(mandi.getState());
            existing.setLatitude(mandi.getLatitude());
            existing.setLongitude(mandi.getLongitude());
            return ResponseEntity.ok(mandiRepository.save(existing));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            mandiRepository.deleteById(id);
            return ResponseEntity.ok("Deleted");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}
