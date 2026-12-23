export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Autentikasi diperlukan.',
      });
    }

    if (!allowedRoles.includes(req.user.userType)) {
      return res.status(403).json({
        message: `Akses ditolak. Peran '${req.user.userType}' tidak memiliki izin untuk fitur ini.`,
      });
    }

    if (req.user.userType === 'seller' && req.user.isSuspended && req.method !== 'GET') {
      return res.status(403).json({
        message:
          'Akun penjual Anda sedang dibekukan karena pelanggaran standar keaslian LemariOri.',
      });
    }

    next();
  };
};
