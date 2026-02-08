package com.kumbhconnect.api.controller;

import java.util.List;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.kumbhconnect.api.dto.ProductCreateDto;
import com.kumbhconnect.api.dto.ProductResponseDto;
import com.kumbhconnect.api.dto.ProductUpdateDto;
import com.kumbhconnect.api.service.ProductService;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponseDto>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<ProductResponseDto> create(
            @RequestParam("Name") String name,
            @RequestParam("Description") String description,
            @RequestParam("Price") Double price,
            @RequestParam("Stock") Integer stock,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        ProductCreateDto dto = new ProductCreateDto();
        dto.setName(name);
        dto.setDescription(description);
        dto.setPrice(price);
        dto.setStock(stock);

        // If image is provided, save it and set the URL
        if (image != null && !image.isEmpty()) {
            try {
                String imageUrl = saveImage(image);
                dto.setImageUrl(imageUrl);
            } catch (Exception e) {
                return ResponseEntity.badRequest().build();
            }
        }

        return ResponseEntity.ok(service.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDto> update(@PathVariable Long id,
            @RequestBody ProductUpdateDto dto) {
        return ResponseEntity.ok(service.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok("Product deleted");
    }

    private String saveImage(MultipartFile file) throws Exception {
        // Save to C:/uploads/ as requested
        String uploadDir = "C:/uploads/";
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        // Generate unique filename
        String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename().replaceAll("\\s+", "_");
        Path filePath = uploadPath.resolve(filename);
        // Save file to disk
        Files.write(filePath, file.getBytes());
        System.out.println("📸 Image saved: " + filePath.toString());
        // Return relative path for database
        return "/uploads/" + filename;
    }
}
