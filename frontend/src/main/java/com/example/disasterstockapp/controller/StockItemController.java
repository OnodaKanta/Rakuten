package com.example.disasterstockapp.controller;

import com.example.disasterstockapp.model.StockItem;
import com.example.disasterstockapp.service.StockItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/items")
public class StockItemController {

    // --- ここからが修正箇所です ---
    private final StockItemService stockItemService;

    // @Autowiredの代わりに、このコンストラクタ経由でStockItemServiceを受け取ります。
    // これにより、テストがしやすくなるなど、多くのメリットがあります。
    public StockItemController(StockItemService stockItemService) {
        this.stockItemService = stockItemService;
    }
    // --- 修正箇所ここまで ---

    @GetMapping
    public List<StockItem> getAllItems() {
        return stockItemService.getAllItems();
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockItem> getItemById(@PathVariable String id) {
        StockItem item = stockItemService.getItemById(id);
        return ResponseEntity.ok(item);
    }

    @PostMapping
    public ResponseEntity<StockItem> createItem(@RequestBody StockItem newItem) {
        StockItem createdItem = stockItemService.createItem(newItem);
        return new ResponseEntity<>(createdItem, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StockItem> updateItem(@PathVariable String id, @RequestBody StockItem itemDetails) {
        StockItem updatedItem = stockItemService.updateItem(id, itemDetails);
        return ResponseEntity.ok(updatedItem);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable String id) {
        stockItemService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }
}

