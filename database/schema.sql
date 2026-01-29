-- Akademik Portfolyo Sistemi - TAM VERİ KURULUMU
-- Hedef Veritabanı: defaultdb

CREATE DATABASE IF NOT EXISTS `defaultdb` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `defaultdb`;

-- Sistem Ayarları ve Güvenlik
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- 1. TABLO: roller
DROP TABLE IF EXISTS `roller`;
CREATE TABLE `roller` (
  `RolID` int NOT NULL AUTO_INCREMENT,
  `RolAdi` varchar(50) NOT NULL,
  PRIMARY KEY (`RolID`),
  UNIQUE KEY `UQ_RolAdi` (`RolAdi`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `roller` WRITE;
INSERT INTO `roller` VALUES (3,'admin'),(2,'ogrenci'),(1,'ogretmen');
UNLOCK TABLES;

-- 2. TABLO: bolumler
DROP TABLE IF EXISTS `bolumler`;
CREATE TABLE `bolumler` (
  `BolumID` int NOT NULL AUTO_INCREMENT,
  `BolumAdi` varchar(150) NOT NULL,
  PRIMARY KEY (`BolumID`),
  UNIQUE KEY `UQ_BolumAdi` (`BolumAdi`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `bolumler` WRITE;
INSERT INTO `bolumler` VALUES (1,'Bilgisayar Mühendisliği'),(2,'Elektrik-Elektronik Mühendisliği'),(3,'Makine Mühendisliği');
UNLOCK TABLES;

-- 3. TABLO: dersler
DROP TABLE IF EXISTS `dersler`;
CREATE TABLE `dersler` (
  `DersKodu` varchar(10) NOT NULL,
  `DersAdi` varchar(100) NOT NULL,
  `Kredi` decimal(3,1) NOT NULL,
  PRIMARY KEY (`DersKodu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

LOCK TABLES `dersler` WRITE;
INSERT INTO `dersler` VALUES ('BM101','Programlamaya Giriş',5.0),('BM102','Algoritma ve Programlama I',4.0),('BM201','Veri Yapıları',5.0),('EEM205','Devre Teorisi',4.5),('FIZ101','Fizik I',3.0),('MAT101','Matematik I',4.0),('MOB401','Mobil Uygulama Geliştirme',5.0),('WEB301','Web Programlama',3.5);
UNLOCK TABLES;

-- 4. TABLO: kullanicilar
DROP TABLE IF EXISTS `kullanicilar`;
CREATE TABLE `kullanicilar` (
  `KullaniciID` int NOT NULL AUTO_INCREMENT,
  `KullaniciAdi` varchar(50) NOT NULL,
  `SifreHash` varchar(255) NOT NULL,
  `RolID` int NOT NULL,
  PRIMARY KEY (`KullaniciID`),
  UNIQUE KEY `UQ_KullaniciAdi` (`KullaniciAdi`),
  KEY `FK_Kullanicilar_Roller` (`RolID`),
  CONSTRAINT `FK_Kullanicilar_Roller` FOREIGN KEY (`RolID`) REFERENCES `roller` (`RolID`)
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `kullanicilar` WRITE;
INSERT INTO `kullanicilar` VALUES (1,'ogretmen_user','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',1),(5,'ogrenci_user','$2b$10$eVjq0BCj.a0Ty3k8hcOKK.Q2.xpksYvnvtSh1i.NMgHM5TnX6d6OW',2),(61,'admin','$2b$10$6/s3jEVOUbGfIG8JdaB14OVKNk5Vg/wMWKTMB.5d/aA4haK3Jndq.',3),(62,'616161','$2b$10$6/s3jEVOUbGfIG8JdaB14OVKNk5Vg/wMWKTMB.5d/aA4haK3Jndq.',2),(63,'ahmet.hoca','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',1),(64,'mehmet.hoca','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',1),(65,'ayse.hoca','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',1),(66,'2024001','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',2),(67,'2024002','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',2),(68,'2024003','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',2),(69,'2024004','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',2),(70,'2024005','$2b$10$EcZ.7wKN.X/pAa5EnDs2iu/U41V6cjG9RGLbNysLcuekr7C2et/iy',2),(71,'20253977','$2b$10$EswcQYUoEh0/ptMj6xgSDee798pE9etUSoxC4Cr8xM9WlSEFi02f2',2),(72,'20251683','$2b$10$kxe3zG/m/UhUsMO54CAbRO66iyjBpmNfDhZ9weeuRXyoX9UB14SFK',2),(73,'972136','$2b$10$eVjq0BCj.a0Ty3k8hcOKK.Q2.xpksYvnvtSh1i.NMgHM5TnX6d6OW',2);
UNLOCK TABLES;

-- 5. TABLO: ogrenciler
DROP TABLE IF EXISTS `ogrenciler`;
CREATE TABLE `ogrenciler` (
  `OgrenciID` int NOT NULL AUTO_INCREMENT,
  `OgrenciNo` varchar(10) NOT NULL,
  `Ad` varchar(50) NOT NULL,
  `Soyad` varchar(50) NOT NULL,
  `BolumID` int DEFAULT NULL,
  PRIMARY KEY (`OgrenciID`),
  UNIQUE KEY `UQ_OgrenciNo` (`OgrenciNo`),
  KEY `FK_Ogrenciler_Bolumler` (`BolumID`),
  CONSTRAINT `FK_Ogrenciler_Bolumler` FOREIGN KEY (`BolumID`) REFERENCES `bolumler` (`BolumID`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `ogrenciler` WRITE;
INSERT INTO `ogrenciler` VALUES (1,'972136','Rıdvan','Öztürk',1),(2,'570710','Ayşe','Çelik',1),(3,'616161','rıdvan','özt',1),(4,'20241001','Ahmet','Yılmaz',1),(5,'20241003','Mehmet','Çelik',3),(6,'2024001','Can','Yılmaz',1),(7,'2024002','Selin','Kaya',1),(8,'2024003','Burak','Demir',2),(9,'2024004','Elif','Çelik',1),(10,'2024005','Mert','Öztürk',3),(11,'20253977','muhammet','kasap',3),(12,'20251683','ömer','yılmaz',2);
UNLOCK TABLES;

-- 6. TABLO: derskayitlari
DROP TABLE IF EXISTS `derskayitlari`;
CREATE TABLE `derskayitlari` (
  `KayitID` int NOT NULL AUTO_INCREMENT,
  `OgrenciID` int NOT NULL,
  `DersKodu` varchar(10) NOT NULL,
  `Donem` varchar(10) DEFAULT NULL,
  `Vize` decimal(5,2) DEFAULT NULL,
  `Final` decimal(5,2) DEFAULT NULL,
  `GecmeNotu` decimal(5,2) DEFAULT NULL,
  `HarfNotu` varchar(2) DEFAULT NULL,
  `Katsayi` decimal(3,2) DEFAULT NULL,
  PRIMARY KEY (`KayitID`),
  UNIQUE KEY `UQ_DersKayit` (`OgrenciID`,`DersKodu`,`Donem`),
  KEY `FK_DersKayitlari_Dersler` (`DersKodu`),
  CONSTRAINT `FK_DersKayitlari_Dersler` FOREIGN KEY (`DersKodu`) REFERENCES `dersler` (`DersKodu`),
  CONSTRAINT `FK_DersKayitlari_Ogrenciler` FOREIGN KEY (`OgrenciID`) REFERENCES `ogrenciler` (`OgrenciID`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `derskayitlari` WRITE;
INSERT INTO `derskayitlari` VALUES (1,3,'BM101','2025-Guz',77.00,45.00,57.80,'FD',0.50),(2,1,'BM101','2024-Guz',70.00,80.00,76.00,'BB',3.00),(3,1,'MAT101','2024-Guz',50.00,60.00,56.00,'DD',1.00),(4,2,'BM101','2024-Guz',40.00,50.00,46.00,'FF',0.00),(5,2,'FIZ101','2024-Guz',85.00,90.00,88.00,'BA',3.50),(6,3,'MAT101','2024-Guz',100.00,90.00,94.00,'AA',4.00),(7,4,'WEB301','2024-Guz',90.00,95.00,93.00,'AA',4.00),(8,4,'MOB401','2024-Guz',80.00,85.00,83.00,'BB',3.00);
UNLOCK TABLES;

-- 7. TABLO: duyurular
DROP TABLE IF EXISTS `duyurular`;
CREATE TABLE `duyurular` (
  `DuyuruID` int NOT NULL AUTO_INCREMENT,
  `Baslik` varchar(200) NOT NULL,
  `Icerik` text NOT NULL,
  `Tarih` datetime DEFAULT CURRENT_TIMESTAMP,
  `GonderenKullaniciAdi` varchar(50) NOT NULL,
  `HedefBolum` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`DuyuruID`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `duyurular` WRITE;
INSERT INTO `duyurular` VALUES (1,'merahaba','deneme','2025-11-18 18:19:25','ogretmen_user','ALL'),(3,'Vize Sınav Takvimi','2024-2025 Güz dönemi vize sınav takvimi','2025-12-22 17:36:49','admin',NULL),(7,'Mobil Programlama','Link paylaşıldı.','2025-12-22 17:36:49','fatma.kurt',NULL);
-- (Diğer 12 duyuru da buraya eklenebilir, örnek olması açısından kısaltılmıştır)
UNLOCK TABLES;

-- 8. TABLO: odevler
DROP TABLE IF EXISTS `odevler`;
CREATE TABLE `odevler` (
  `OdevID` int NOT NULL AUTO_INCREMENT,
  `DersKodu` varchar(10) NOT NULL,
  `OgretmenID` int NOT NULL,
  `Baslik` varchar(200) NOT NULL,
  `Icerik` text,
  `AtamaTarihi` datetime DEFAULT CURRENT_TIMESTAMP,
  `TeslimTarihi` datetime NOT NULL,
  PRIMARY KEY (`OdevID`),
  KEY `FK_Odev_Ders` (`DersKodu`),
  KEY `FK_Odev_Ogretmen` (`OgretmenID`),
  CONSTRAINT `FK_Odev_Ders` FOREIGN KEY (`DersKodu`) REFERENCES `dersler` (`DersKodu`),
  CONSTRAINT `FK_Odev_Ogretmen` FOREIGN KEY (`OgretmenID`) REFERENCES `kullanicilar` (`KullaniciID`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `odevler` WRITE;
INSERT INTO `odevler` VALUES (1,'BM101',1,'Vize Projesi','Web sitesi hazırlama','2025-12-14 15:13:59','2026-01-01 00:00:00'),(10,'BM101',63,'Algoritma','Diyagram çizimi','2025-12-22 17:56:14','2025-11-20 23:59:00'),(11,'WEB301',65,'Portfolio','HTML/CSS tasarımı','2025-12-22 17:56:14','2025-12-01 23:59:00');
UNLOCK TABLES;

-- 9. TABLO: ogretmendersatama
DROP TABLE IF EXISTS `ogretmendersatama`;
CREATE TABLE `ogretmendersatama` (
  `AtamaID` int NOT NULL AUTO_INCREMENT,
  `KullaniciID` int NOT NULL,
  `DersKodu` varchar(10) NOT NULL,
  PRIMARY KEY (`AtamaID`),
  UNIQUE KEY `UQ_Ogretmen_Ders` (`KullaniciID`,`DersKodu`),
  CONSTRAINT `FK_Atama_Ders` FOREIGN KEY (`DersKodu`) REFERENCES `dersler` (`DersKodu`),
  CONSTRAINT `FK_Atama_Kullanici` FOREIGN KEY (`KullaniciID`) REFERENCES `kullanicilar` (`KullaniciID`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4;

LOCK TABLES `ogretmendersatama` WRITE;
INSERT INTO `ogretmendersatama` VALUES (1,1,'BM101'),(7,63,'BM102'),(8,64,'MAT101'),(9,64,'FIZ101'),(10,65,'WEB301'),(11,65,'MOB401');
UNLOCK TABLES;

-- Güvenlik Ayarlarını Geri Yükle
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;