package com.farmer.controller;

import com.farmer.model.CropPrice;
import com.farmer.model.Mandi;
import com.farmer.repository.CropPriceRepository;
import com.farmer.repository.MandiRepository;
import com.farmer.service.CropPriceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/prices")
public class CropPriceController {

    private final CropPriceService cropPriceService;
    private final MandiRepository mandiRepository;
    private final CropPriceRepository cropPriceRepository;

    public CropPriceController(CropPriceService cropPriceService, MandiRepository mandiRepository, CropPriceRepository cropPriceRepository) {
        this.cropPriceService = cropPriceService;
        this.mandiRepository = mandiRepository;
        this.cropPriceRepository = cropPriceRepository;
    }

    @GetMapping("/all")
    public ResponseEntity<List<CropPrice>> getAll() {
        return ResponseEntity.ok(cropPriceService.getAll());
    }

    @GetMapping("/district/{district}")
    public ResponseEntity<List<CropPrice>> getByDistrict(@PathVariable String district) {
        return ResponseEntity.ok(cropPriceService.getPricesByDistrict(district));
    }

    @GetMapping("/search")
    public ResponseEntity<List<CropPrice>> search(@RequestParam String crop) {
        return ResponseEntity.ok(cropPriceService.searchByCrop(crop));
    }

    @GetMapping("/mandi/{mandiId}")
    public ResponseEntity<List<CropPrice>> getByMandi(@PathVariable Long mandiId) {
        return ResponseEntity.ok(cropPriceService.getPricesByMandi(mandiId));
    }

    @PostMapping
    public ResponseEntity<?> addPrice(@RequestBody CropPrice cropPrice) {
        try {
            if (cropPrice.getMandi() == null || cropPrice.getMandi().getId() == null)
                return ResponseEntity.badRequest().body("Mandi ID is required");
            Mandi mandi = mandiRepository.findById(cropPrice.getMandi().getId()).orElse(null);
            if (mandi == null)
                return ResponseEntity.badRequest().body("Mandi not found with ID: " + cropPrice.getMandi().getId());
            cropPrice.setMandi(mandi);
            return ResponseEntity.ok(cropPriceService.save(cropPrice));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePrice(@PathVariable Long id, @RequestBody CropPrice cropPrice) {
        try {
            CropPrice existing = cropPriceRepository.findById(id).orElse(null);
            if (existing == null) return ResponseEntity.badRequest().body("Price not found");
            Mandi mandi = mandiRepository.findById(cropPrice.getMandi().getId()).orElse(null);
            if (mandi == null) return ResponseEntity.badRequest().body("Mandi not found");
            existing.setCropName(cropPrice.getCropName());
            existing.setVariety(cropPrice.getVariety());
            existing.setMinPrice(cropPrice.getMinPrice());
            existing.setMaxPrice(cropPrice.getMaxPrice());
            existing.setModalPrice(cropPrice.getModalPrice());
            existing.setPriceDate(cropPrice.getPriceDate());
            existing.setMandi(mandi);
            return ResponseEntity.ok(cropPriceRepository.save(existing));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePrice(@PathVariable Long id) {
        try {
            cropPriceRepository.deleteById(id);
            return ResponseEntity.ok("Deleted");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}
