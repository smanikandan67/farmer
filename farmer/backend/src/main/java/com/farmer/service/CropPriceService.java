package com.farmer.service;

import com.farmer.model.CropPrice;
import com.farmer.repository.CropPriceRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CropPriceService {

    private final CropPriceRepository cropPriceRepository;

    public CropPriceService(CropPriceRepository cropPriceRepository) {
        this.cropPriceRepository = cropPriceRepository;
    }

    public List<CropPrice> getAll() {
        return cropPriceRepository.findAll();
    }

    public List<CropPrice> getPricesByDistrict(String district) {
        return cropPriceRepository.findByDistrict(district);
    }

    public List<CropPrice> searchByCrop(String cropName) {
        return cropPriceRepository.findByCropNameContainingIgnoreCase(cropName);
    }

    public List<CropPrice> getPricesByMandi(Long mandiId) {
        return cropPriceRepository.findByMandiId(mandiId);
    }

    public CropPrice save(CropPrice cropPrice) {
        return cropPriceRepository.save(cropPrice);
    }
}
