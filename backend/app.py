from flask import Flask, request, Response
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from bson.json_util import dumps # ★★★ MongoDB公式のJSON変換ツールをインポート ★★★

# --- Flaskアプリケーションの初期化 ---
app = Flask(__name__)
CORS(app) # CORSを有効にし、ブラウザからのリクエストを許可

# --- MongoDBへの接続 ---
client = MongoClient('mongodb://localhost:27017/')
db = client['disaster_stock_db']
stock_items_collection = db['stock_items']

# --- APIエンドポイントの定義 ---

# [GET] すべての備蓄品を取得
@app.route('/api/v1/items', methods=['GET'])
def get_all_items():
    items = list(stock_items_collection.find())
    # ★★★ dumpsを使い、Content-Typeを明示的に指定 ★★★
    return Response(dumps(items), mimetype='application/json')

# [POST] 新しい備蓄品を登録
@app.route('/api/v1/items', methods=['POST'])
def create_item():
    item_data = request.json
    result = stock_items_collection.insert_one(item_data)
    new_item = stock_items_collection.find_one({"_id": result.inserted_id})
    # ★★★ dumpsを使い、Content-Typeを明示的に指定 ★★★
    return Response(dumps(new_item), mimetype='application/json', status=201)

# [GET] IDで単一の備蓄品を取得
@app.route('/api/v1/items/<item_id>', methods=['GET'])
def get_item(item_id):
    try:
        item = stock_items_collection.find_one({'_id': ObjectId(item_id)})
        if item:
            # ★★★ dumpsを使い、Content-Typeを明示的に指定 ★★★
            return Response(dumps(item), mimetype='application/json')
        else:
            return Response(dumps({"error": "Item not found"}), mimetype='application/json', status=404)
    except Exception:
        return Response(dumps({"error": "Invalid item ID format"}), mimetype='application/json', status=400)


# [PUT] IDで備蓄品を更新
@app.route('/api/v1/items/<item_id>', methods=['PUT'])
def update_item(item_id):
    update_data = request.json
    result = stock_items_collection.update_one(
        {'_id': ObjectId(item_id)},
        {'$set': update_data}
    )
    if result.matched_count > 0:
        updated_item = stock_items_collection.find_one({'_id': ObjectId(item_id)})
        # ★★★ dumpsを使い、Content-Typeを明示的に指定 ★★★
        return Response(dumps(updated_item), mimetype='application/json')
    else:
        return Response(dumps({"error": "Item not found"}), mimetype='application/json', status=404)

# [DELETE] IDで備蓄品を削除
@app.route('/api/v1/items/<item_id>', methods=['DELETE'])
def delete_item(item_id):
    result = stock_items_collection.delete_one({'_id': ObjectId(item_id)})
    if result.deleted_count > 0:
        return Response(status=204) # No Content
    else:
        return Response(dumps({"error": "Item not found"}), mimetype='application/json', status=404)

# --- サーバーの起動 ---
if __name__ == '__main__':
    app.run(debug=True, port=5001)

