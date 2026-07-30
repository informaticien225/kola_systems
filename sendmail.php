<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);

    $nom = htmlspecialchars($data['nom']);
    $email = htmlspecialchars($data['email']);
    $telephone = htmlspecialchars($data['countryCode']." ".$data['telephone']);
    $sujet = !empty($data['sujet']) ? htmlspecialchars($data['sujet']) : "Nouveau message du formulaire";
    $messageContent = htmlspecialchars($data['message']);

    $mail = new PHPMailer(true);

    try {
        // Paramètres SMTP
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'informaticienak@gmail.com';
        $mail->Password   = 'ppre mdyi vinh dybx'; // à remplacer
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;

        // Destinataires
        $mail->setFrom('informaticienak@gmail.com', '3i Domotique');
        $mail->addReplyTo($email, $nom);
        $mail->addAddress('informaticienak@gmail.com'); // Email qui reçoit les messages

        // Contenu
        $mail->isHTML(true);
        $mail->Subject = $sujet;
        $mail->Body    = "
            <h2>Nouveau message depuis le formulaire de contact</h2>
            <p><strong>Nom :</strong> $nom</p>
            <p><strong>Email :</strong> $email</p>
            <p><strong>Téléphone :</strong> $telephone</p>
            <p><strong>Message :</strong><br>$messageContent</p>
        ";
        $mail->AltBody = "Nom: $nom\nEmail: $email\nTéléphone: $telephone\nMessage:\n$messageContent";

        $mail->send();
        echo json_encode(["message" => "✅ Message envoyé avec succès !"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["message" => "❌ Message non envoyé. Erreur: {$mail->ErrorInfo}"]);
    }

} else {
    http_response_code(405);
    echo json_encode(["message" => "Méthode non autorisée."]);
}
