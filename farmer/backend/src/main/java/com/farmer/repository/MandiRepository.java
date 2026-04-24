package com.farmer.repository;

import com.farmer.model.Mandi;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MandiRepository extends JpaRepository<Mandi, Long> {
    List<Mandi> findByDistrict(String district);
    List<Mandi> findByState(String state);
}
