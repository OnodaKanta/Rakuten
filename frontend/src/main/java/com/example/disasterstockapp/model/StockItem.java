package com.example.disasterstockapp.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

/**
 * 備蓄品データを表すモデルクラス（エンティティ）。
 * MongoDBの "stock_items" コレクションにマッピングされます。
 */
@Data // Lombok: getter, setter, toString, equals, hashCode を自動生成
@Document(collection = "stock_items")
public class StockItem {

    /**
     * ドキュメントの一意なID。MongoDBによって自動的に生成されます。
     */
    @Id
    private String id;

    /**
     * 備蓄品の名称 (例: "ミネラルウォーター 2L")
     */
    private String name;

    /**
     * カテゴリ (例: "食料", "水", "衛生用品")
     */
    private String category;

    /**
     * 数量
     */
    private int quantity;

    /**
     * 単位 (例: "本", "個", "箱")
     */
    private String unit;

    /**
     * 消費期限・使用推奨期限
     */
    private LocalDate expiryDate;

    /**
     * 保管場所 (例: "キッチンの棚", "防災リュック")
     */
    private String storageLocation;

    /**
     * メモ
     */
    private String notes;
}

