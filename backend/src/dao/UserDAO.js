import { User, Session } from '../models/User.js';

export const userDAO = {
  buscar: (usuario) => User.findOne({ usuario }).lean(),
  obtener: (id) => User.findById(id).lean(),
  crear: (datos) => User.create(datos),
  listar: () =>
    User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean(),
  cambiarEstado: (id, estado) =>
    User.findOneAndUpdate(
      { _id: id, rol: 'usuario' },
      { estado },
      { new: true },
    )
      .select('-passwordHash')
      .lean(),
  guardarSesion: (datos) => Session.create(datos),
  buscarSesion: (tokenHash) =>
    Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } }).lean(),
  borrarSesion: (tokenHash) => Session.deleteOne({ tokenHash }),
  borrarSesionesUsuario: (userId) => Session.deleteMany({ userId }),
};
