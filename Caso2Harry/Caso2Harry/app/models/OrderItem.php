<?php
class OrderItem {
    private $conn;
    private $table = 'order_items';

    public $item_id;
    public $order_id;
    public $product_id;
    public $product_title;
    public $product_price;
    public $quantity;
    public $subtotal;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (order_id, product_id, product_title, product_price, quantity, subtotal) 
                  VALUES (:order_id, :product_id, :product_title, :product_price, :quantity, :subtotal)";

        $stmt = $this->conn->prepare($query);

        $this->order_id = htmlspecialchars(strip_tags($this->order_id));
        $this->product_id = htmlspecialchars(strip_tags($this->product_id));
        $this->product_title = htmlspecialchars(strip_tags($this->product_title));
        $this->product_price = htmlspecialchars(strip_tags($this->product_price));
        $this->quantity = htmlspecialchars(strip_tags($this->quantity));
        $this->subtotal = htmlspecialchars(strip_tags($this->subtotal));

        $stmt->bindParam(':order_id', $this->order_id);
        $stmt->bindParam(':product_id', $this->product_id);
        $stmt->bindParam(':product_title', $this->product_title);
        $stmt->bindParam(':product_price', $this->product_price);
        $stmt->bindParam(':quantity', $this->quantity);
        $stmt->bindParam(':subtotal', $this->subtotal);

        return $stmt->execute();
    }
}
?>