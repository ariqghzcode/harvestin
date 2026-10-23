require('dotenv').config();
const { minioClient, BUCKET_NAME } = require('../config/minio');

// Minimal 1x1 valid PNG buffer for placeholder media
const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

// Minimal 1x1 valid JPEG buffer
const SAMPLE_JPEG_BUFFER = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64'
);

const FOLDERS = [
  { prefix: 'farms', description: 'Foto lahan, kebun, dan sertifikat petani' },
  { prefix: 'commodities', description: 'Foto komoditas dan hasil panen harian/musiman' },
  { prefix: 'reviews', description: 'Foto kondisi bahan pangan saat diterima oleh UMKM' },
  { prefix: 'avatars', description: 'Foto profil pengguna' },
];

const SAMPLE_MEDIA = [
  { path: 'reviews/bukti_kesegaran_order_081.jpg', desc: 'Foto Bukti Kesegaran Cabai Panen Fajar' },
  { path: 'reviews/timbangan_digital_order_081.jpg', desc: 'Foto Timbangan Digital Bersama di Kebun' },
  { path: 'commodities/cabai_rawit_merah.jpg', desc: 'Komoditas Cabai Rawit Domba Grade A' },
  { path: 'commodities/bawang_merah_brebes.jpg', desc: 'Komoditas Bawang Merah Kering Panen' },
  { path: 'commodities/mangga_gedong_gincu.jpg', desc: 'Komoditas Mangga Gedong Gincu Matang Pohon' },
  { path: 'commodities/sawi_pakcoy.jpg', desc: 'Komoditas Sawi Pakcoy Hidroponik' },
  { path: 'avatars/warung_bu_siti.png', desc: 'Avatar UMKM Warung Bu Siti' },
  { path: 'farms/cibodas_mandiri.jpg', desc: 'Lahan Kelompok Tani Cibodas Mandiri Lembang' },
];

async function setupMinioBucket() {
  console.log('🌾 ========================================================');
  console.log('🌾  HarvestIn MinIO Storage Setup (SPECIFICATION.md 4.3)  ');
  console.log('🌾 ========================================================');

  try {
    // 1. Verify or Create Bucket
    console.log(`[1/3] Memeriksa keberadaan bucket '${BUCKET_NAME}'...`);
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
      console.log(`✓ Bucket '${BUCKET_NAME}' berhasil dibuat.`);
    } else {
      console.log(`✓ Bucket '${BUCKET_NAME}' sudah aktif.`);
    }

    // 2. Set Public Read Access Policy
    console.log('[2/3] Mengonfigurasi Public-Read Policy untuk akses foto...');
    const readOnlyPolicy = {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'PublicReadAccess',
          Effect: 'Allow',
          Principal: '*',
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`],
        },
      ],
    };
    await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify(readOnlyPolicy));
    console.log(`✓ Public read policy aktif pada arn:aws:s3:::${BUCKET_NAME}/*`);

    // 3. Create Folder Hierarchy & Sample Media
    console.log('[3/3] Menginisialisasi struktur direktori & berkas media awal:');
    for (const folder of FOLDERS) {
      const folderMarkerKey = `${folder.prefix}/.keep`;
      const meta = { 'Content-Type': 'text/plain', 'Description': folder.description };
      const descBuffer = Buffer.from(`HarvestIn Media Directory: ${folder.prefix} - ${folder.description}`);
      await minioClient.putObject(BUCKET_NAME, folderMarkerKey, descBuffer, descBuffer.length, meta);
      console.log(`  📁 ${folder.prefix}/ -> ${folder.description}`);
    }

    console.log('\n  Unggah berkas media sampel terverifikasi:');
    for (const media of SAMPLE_MEDIA) {
      const isPng = media.path.endsWith('.png');
      const buffer = isPng ? SAMPLE_PNG_BUFFER : SAMPLE_JPEG_BUFFER;
      const mime = isPng ? 'image/png' : 'image/jpeg';
      await minioClient.putObject(BUCKET_NAME, media.path, buffer, buffer.length, {
        'Content-Type': mime,
        'Description': media.desc,
      });
      console.log(`  📸 ${media.path} (${media.desc})`);
    }

    console.log('\n🎉 ========================================================');
    console.log(`🎉  MinIO Bucket '${BUCKET_NAME}' Siap Sesuai SPECIFICATION.md!`);
    console.log('🎉 ========================================================\n');
    return true;
  } catch (error) {
    console.error('❌ MinIO Setup Gagal:', error.message);
    throw error;
  }
}

if (require.main === module) {
  setupMinioBucket()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { setupMinioBucket };
