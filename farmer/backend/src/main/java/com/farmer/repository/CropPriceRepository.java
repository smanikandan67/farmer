package com.farmer.repository;

import com.farmer.model.CropPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CropPriceRepository extends JpaRepository<CropPrice, Long> {

    List<CropPrice> findByMandiId(Long mandiId);

    List<CropPrice> findByCropNameContainingIgnoreCase(String cropName);

    @Query("SELECT cp FROM CropPrice cp WHERE cp.mandi.district = :district ORDER BY cp.priceDate DESC")
    List<CropPrice> findByDistrict(@Param("district") String district);
}
