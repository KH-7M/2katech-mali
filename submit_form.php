<?php
// Configuration de l'en-tête pour le JSON
header('Content-Type: application/json; charset=utf-8');

// Configuration des paramètres de connexion à la base de données
define('DB_HOST', '127.0.0.1');
define('DB_NAME', '2katech_contacts');
define('DB_USER', 'root'); // À adapter selon votre configuration
define('DB_PASS', ''); // À adapter selon votre configuration

// Fonction pour se connecter à la base de données
function connectDB() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $pdo = new PDO($dsn, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $pdo;
    } catch (PDOException $e) {
        error_log("Erreur de connexion à la base de données: " . $e->getMessage());
        return null;
    }
}

// Fonction pour nettoyer les données
function sanitizeInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

// Fonction pour valider l'email
function isValidEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

// Fonction pour valider le téléphone (format simplifié)
function isValidPhone($phone) {
    if (empty($phone)) return true;
    // Autorise les numéros avec +, espaces, tirets et parenthèses
    return preg_match('/^[\+\s\d\(\)-]{8,20}$/', $phone);
}

// Fonction principale pour traiter le formulaire
function processForm() {
    // Vérifier si la requête est de type POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        return [
            'success' => false,
            'message' => 'Méthode non autorisée.'
        ];
    }

    // Vérifier les champs obligatoires
    $required_fields = ['name', 'email', 'service_type', 'message'];
    foreach ($required_fields as $field) {
        if (empty($_POST[$field])) {
            return [
                'success' => false,
                'message' => 'Le champ ' . $field . ' est obligatoire.'
            ];
        }
    }

    // Nettoyer et valider les données
    $name = sanitizeInput($_POST['name']);
    $email = sanitizeInput($_POST['email']);
    $phone = isset($_POST['phone']) ? sanitizeInput($_POST['phone']) : null;
    $company = isset($_POST['company']) ? sanitizeInput($_POST['company']) : null;
    $service_type = sanitizeInput($_POST['service_type']);
    $budget = isset($_POST['budget']) ? sanitizeInput($_POST['budget']) : null;
    $message = sanitizeInput($_POST['message']);

    // Validation de l'email
    if (!isValidEmail($email)) {
        return [
            'success' => false,
            'message' => 'Adresse email invalide.'
        ];
    }

    // Validation du téléphone
    if (!isValidPhone($phone)) {
        return [
            'success' => false,
            'message' => 'Numéro de téléphone invalide.'
        ];
    }

    // Récupérer l'adresse IP et le user agent
    $ip_address = $_SERVER['REMOTE_ADDR'] ?? null;
    $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? null;

    // Connexion à la base de données
    $pdo = connectDB();
    if (!$pdo) {
        return [
            'success' => false,
            'message' => 'Erreur de connexion à la base de données.'
        ];
    }

    try {
        // Préparer la requête d'insertion
        $sql = "INSERT INTO contact_requests 
                (name, email, phone, company, service_type, budget, message, ip_address, user_agent) 
                VALUES 
                (:name, :email, :phone, :company, :service_type, :budget, :message, :ip_address, :user_agent)";
        
        $stmt = $pdo->prepare($sql);
        
        // Binder les paramètres
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':company', $company);
        $stmt->bindParam(':service_type', $service_type);
        $stmt->bindParam(':budget', $budget);
        $stmt->bindParam(':message', $message);
        $stmt->bindParam(':ip_address', $ip_address);
        $stmt->bindParam(':user_agent', $user_agent);
        
        // Exécuter la requête
        if ($stmt->execute()) {
            return [
                'success' => true,
                'message' => 'Votre demande a été enregistrée avec succès ! Nous vous répondrons dans les plus brefs délais.',
                'request_id' => $pdo->lastInsertId()
            ];
        } else {
            return [
                'success' => false,
                'message' => 'Erreur lors de l\'enregistrement dans la base de données.'
            ];
        }
        
    } catch (PDOException $e) {
        error_log("Erreur d'insertion dans la base de données: " . $e->getMessage());
        return [
            'success' => false,
            'message' => 'Erreur technique. Veuillez réessayer plus tard.'
        ];
    }
}

// Traiter le formulaire et retourner la réponse en JSON
$response = processForm();
echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>