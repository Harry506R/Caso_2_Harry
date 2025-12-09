<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../../config/database.php';
require_once '../models/Order.php';
require_once '../models/OrderItem.php';

class OrderController {
    private $db;
    private $orderModel;
    private $orderItemModel;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->orderModel = new Order($this->db);
        $this->orderItemModel = new OrderItem($this->db);
    }

    public function createOrder() {
        try {
            $data = json_decode(file_get_contents("php://input"), true);

            if (empty($data['customer_name']) || empty($data['customer_email']) || empty($data['items'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'message' => 'Datos incompletos'
                ]);
                return;
            }

            if (!filter_var($data['customer_email'], FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'message' => 'Email inválido.'
                ]);
                return;
            }

            if (count($data['items']) === 0) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'message' => 'Debes agregar al menos un producto al pedido.'
                ]);
                return;
            }

            $this->db->beginTransaction();

            $this->orderModel->customer_name = $data['customer_name'];
            $this->orderModel->customer_email = $data['customer_email'];
            $this->orderModel->total = $data['total'];

            if (!$this->orderModel->create()) {
                $this->db->rollBack();
                http_response_code(500);
                echo json_encode([
                    'success' => false,
                    'message' => 'Error al crear el pedido.'
                ]);
                return;
            }

            $order_id = $this->orderModel->order_id;

            foreach ($data['items'] as $item) {
                $this->orderItemModel->order_id = $order_id;
                $this->orderItemModel->product_id = $item['id'];
                $this->orderItemModel->product_title = $item['title'];
                $this->orderItemModel->product_price = $item['price'];
                $this->orderItemModel->quantity = $item['quantity'];
                $this->orderItemModel->subtotal = $item['subtotal'];

                if (!$this->orderItemModel->create()) {
                    $this->db->rollBack();
                    http_response_code(500);
                    echo json_encode([
                        'success' => false,
                        'message' => 'Error al guardar los productos.'
                    ]);
                    return;
                }
            }

            $this->db->commit();

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => '¡Pedido guardado!',
                'order_id' => $order_id
            ]);

        } catch (Exception $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Error del servidor: ' . $e->getMessage()
            ]);
        }
    }
}




if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $controller = new OrderController();
    $controller->createOrder();
} else if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metodo no permitido.'
    ]);
}
?>