package com.example.disasterstockapp.service;

import com.example.disasterstockapp.exception.ResourceNotFoundException;
import com.example.disasterstockapp.model.StockItem;
import com.example.disasterstockapp.repository.StockItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 備蓄品に関するビジネスロジックを担当するサービスクラス。
 */
@Service
public class StockItemService {

    @Autowired
    private StockItemRepository stockItemRepository;

    /**
     * すべての備蓄品を取得します。
     * @return 備蓄品のリスト
     */
    public List<StockItem> getAllItems() {
        return stockItemRepository.findAll();
    }

    /**
     * IDに基づいて備蓄品を1件取得します。
     * @param id 取得する備蓄品のID
     * @return 見つかった備蓄品
     * @throws ResourceNotFoundException 指定されたIDの備蓄品が見つからない場合
     */
    public StockItem getItemById(String id) {
        return stockItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockItem not found with id: " + id));
    }

    /**
     * 新しい備蓄品を保存します。
     * @param stockItem 保存する備蓄品
     * @return 保存された備蓄品
     */
    public StockItem createItem(StockItem stockItem) {
        // 新規作成なのでIDはnullのはず
        stockItem.setId(null);
        return stockItemRepository.save(stockItem);
    }

    /**
     * 既存の備蓄品を更新します。
     * @param id 更新する備蓄品のID
     * @param itemDetails 更新内容
     * @return 更新された備蓄品
     * @throws ResourceNotFoundException 指定されたIDの備蓄品が見つからない場合
     */
    public StockItem updateItem(String id, StockItem itemDetails) {
        // まずは更新対象のデータをIDで取得
        StockItem existingItem = getItemById(id);

        // 取得したデータの内容を、リクエストされた内容で上書き
        existingItem.setName(itemDetails.getName());
        existingItem.setCategory(itemDetails.getCategory());
        existingItem.setQuantity(itemDetails.getQuantity());
        existingItem.setUnit(itemDetails.getUnit());
        existingItem.setExpiryDate(itemDetails.getExpiryDate());
        existingItem.setStorageLocation(itemDetails.getStorageLocation());
        existingItem.setNotes(itemDetails.getNotes());

        // 上書きしたデータを保存
        return stockItemRepository.save(existingItem);
    }

    /**
     * 備蓄品を削除します。
     * @param id 削除する備蓄品のID
     * @throws ResourceNotFoundException 指定されたIDの備蓄品が見つからない場合
     */
    public void deleteItem(String id) {
        // 削除対象が存在するか確認
        if (!stockItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("StockItem not found with id: " + id);
        }
        // 存在すれば削除
        stockItemRepository.deleteById(id);
    }
}

