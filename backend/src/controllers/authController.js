const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, UmkmProfile, FarmerProfile, sequelize } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_harvestin_change_in_production_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

async function register(req, res) {
  try {
    const {
      name,
      email,
      password,
      phoneNumber,
      role = 'umkm',
      businessName,
      businessType,
      districtName,
      address,
      latitude,
      longitude,
      farmName,
      poktanName,
    } = req.body;

    // Validation
    if (!name || !email || !password || !phoneNumber) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Nama, email, nomor telepon, dan kata sandi wajib diisi',
        },
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Format email tidak valid',
        },
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Kata sandi minimal terdiri dari 6 karakter',
        },
      });
    }

    const validRoles = ['umkm', 'farmer', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Peran (role) harus salah satu dari: umkm, farmer, admin',
        },
      });
    }

    // Check unique email
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_EMAIL',
          message: 'Email sudah terdaftar dalam sistem',
        },
      });
    }

    // Check unique phone number
    const existingPhone = await User.findOne({ where: { phoneNumber } });
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_PHONE',
          message: 'Nomor telepon sudah terdaftar dalam sistem',
        },
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let newUser;
    let newProfile;

    const t = await sequelize.transaction();

    try {
      newUser = await User.create(
        {
          name,
          email,
          phoneNumber,
          passwordHash,
          role,
          isActive: true,
        },
        { transaction: t }
      );

      if (role === 'umkm') {
        newProfile = await UmkmProfile.create(
          {
            userId: newUser.id,
            businessName: businessName || name,
            businessType: businessType || 'warung',
            districtName: districtName || 'Bandung Kulon',
            address: address || 'Bandung, Jawa Barat',
            latitude: latitude ? parseFloat(latitude) : -6.9175,
            longitude: longitude ? parseFloat(longitude) : 107.575,
            contactPerson: name,
          },
          { transaction: t }
        );
      } else if (role === 'farmer') {
        newProfile = await FarmerProfile.create(
          {
            userId: newUser.id,
            farmName: farmName || `Kebun ${name}`,
            poktanName: poktanName || 'Kelompok Tani Mandiri',
            address: address || 'Lembang, Jawa Barat',
            latitude: latitude ? parseFloat(latitude) : -6.815,
            longitude: longitude ? parseFloat(longitude) : 107.6719,
            isVerified: true,
          },
          { transaction: t }
        );
      }

      await t.commit();
    } catch (createErr) {
      await t.rollback();
      throw createErr;
    }

    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(201).json({
      success: true,
      message: 'Registrasi akun pengguna berhasil',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        role: newUser.role,
        profile: newProfile,
      },
    });
  } catch (error) {
    console.error('Error register:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Gagal melakukan registrasi akun pengguna',
      },
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Email dan kata sandi wajib diisi',
        },
      });
    }

    const user = await User.findOne({
      where: { email },
      include: [
        { model: UmkmProfile, as: 'umkmProfile' },
        { model: FarmerProfile, as: 'farmerProfile' },
      ],
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email atau kata sandi tidak valid',
        },
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email atau kata sandi tidak valid',
        },
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      success: true,
      message: 'Autentikasi berhasil',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        avatarUrl: user.avatarUrl,
        umkmProfile: user.umkmProfile,
        farmerProfile: user.farmerProfile,
      },
    });
  } catch (error) {
    console.error('Error login:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Gagal melakukan login',
      },
    });
  }
}

async function getMe(req, res) {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['passwordHash'] },
      include: [
        { model: UmkmProfile, as: 'umkmProfile' },
        { model: FarmerProfile, as: 'farmerProfile' },
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Profil pengguna tidak ditemukan',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error getMe:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Gagal mengambil profil pengguna',
      },
    });
  }
}

async function getCurrentUmkm(req, res) {
  try {
    // If not authenticated, return Guest reference data for spatial proximity query
    if (!req.user) {
      return res.status(200).json({
        success: true,
        data: {
          id: 'guest',
          name: 'Guest',
          businessType: 'Mode Tamu',
          district: 'Bandung Kulon',
          address: 'Bandung Kulon, Kota Bandung',
          lat: -6.9175,
          lng: 107.575,
          initials: 'G',
        },
      });
    }

    let profile = null;

    if (req.user.role === 'umkm') {
      profile = await UmkmProfile.findOne({
        where: { userId: req.user.id },
        include: [{ model: User, as: 'user', attributes: ['name', 'phoneNumber', 'email'] }],
      });
    }

    if (!profile) {
      const userInitials = (req.user.name || 'User')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      return res.status(200).json({
        success: true,
        data: {
          id: req.user.id,
          name: req.user.name,
          businessType: req.user.role === 'farmer' ? 'Petani Pemasok' : 'UMKM Kuliner',
          district: 'Bandung Kulon',
          address: 'Kota Bandung',
          lat: -6.9175,
          lng: 107.575,
          initials: userInitials,
        },
      });
    }

    const businessName = profile.businessName || req.user.name || 'UMKM Kuliner';
    const initials = businessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return res.status(200).json({
      success: true,
      data: {
        id: profile.id,
        name: businessName,
        businessType: profile.businessType || 'UMKM Kuliner',
        district: profile.districtName || 'Bandung Kulon',
        address: profile.address || 'Jl. Holis No. 88, Bandung Kulon',
        lat: parseFloat(profile.latitude) || -6.9175,
        lng: parseFloat(profile.longitude) || 107.575,
        initials,
      },
    });
  } catch (error) {
    console.error('Error getCurrentUmkm:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Gagal memuat profil UMKM' },
    });
  }
}

module.exports = {
  register,
  login,
  getMe,
  getCurrentUmkm,
};
