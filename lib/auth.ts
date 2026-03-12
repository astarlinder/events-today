import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { logger } from './logger'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        nombre: { label: 'Nombre', type: 'text' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.nombre || !credentials?.password) return null

        const user = await prisma.usuario.findUnique({
          where: { nombre: credentials.nombre },
        })
        if (!user) {
          logger.warn('auth.login_failed', { nombre: credentials.nombre, reason: 'user_not_found' })
          return null
        }

        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) {
          logger.warn('auth.login_failed', { nombre: credentials.nombre, reason: 'wrong_password' })
          return null
        }

        logger.info('auth.login_success', { nombre: user.nombre, role: user.role })
        return {
          id: String(user.id),
          name: user.nombre,
          email: user.email,
          role: user.role,
          premium: user.premium,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role
        token.premium = (user as any).premium
        token.id = (user as any).id
      }
      if (trigger === 'update' && session) {
        if (session.premium !== undefined) token.premium = session.premium
        if (session.role !== undefined) token.role = session.role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role
        ;(session.user as any).premium = token.premium
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
}
