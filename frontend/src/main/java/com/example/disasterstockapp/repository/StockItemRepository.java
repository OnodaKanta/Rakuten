package com.example.disasterstockapp.repository;

import com.example.disasterstockapp.model.StockItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

// ↓↓↓ 不要な "import java.util.List;" を削除しました ↓↓↓

/**
 * StockItemエンティティのためのリポジトリインターフェース。
 * MongoRepositoryを継承することで、基本的なCRUD操作が自動的に提供されます。
 */
@Repository
public interface StockItemRepository extends MongoRepository<StockItem, String> {

    // 将来的にカテゴリ検索などのカスタム機能を追加する場合は、ここにメソッドを定義します。
    // 例: List<StockItem> findByCategory(String category);

}

