<?php
class Order {
    private $conn;
    private $table = 'orders';

    public $order_id;
    public $customer_name;
    public $customer_email;
    public $order_date;
    public $total;

    public function __construct($db) {
        $this->conn = $db;
    }

    
    
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (customer_name, customer_email, total) 
                  VALUES (:customer_name, :customer_email, :total)";

        $stmt = $this->conn->prepare($query);

        $this->customer_name = htmlspecialchars(strip_tags($this->customer_name));
        $this->customer_email = htmlspecialchars(strip_tags($this->customer_email));
        $this->total = htmlspecialchars(strip_tags($this->total));

        $stmt->bindParam(':customer_name', $this->customer_name);
        $stmt->bindParam(':customer_email', $this->customer_email);
        $stmt->bindParam(':total', $this->total);

        if($stmt->execute()) {
            $this->order_id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    public function getAll() {
        $query = "SELECT * FROM " . $this->table . " ORDER BY order_date DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }
}
?>