const { FIREBASE_PATHS } = require('../config/constants');
const { db } = require('../config/firebase');
const { logger } = require('../utils/logger');

class SessionService {
  async getActiveSessionsCount() {
    const snapshot = await db.ref(FIREBASE_PATHS.ACTIVE_USERS_PARTICIPANTS).once('value');
    return snapshot.numChildren();
  }

  async hasActiveHostSession() {
    const countSnapshot = await db.ref(FIREBASE_PATHS.ACTIVE_USERS_COUNTS_HOSTS).once('value');
    const count = countSnapshot.val() || 0;
    return count > 0;
  }

  async endSession(hostId) {
    logger.info(`Ending session by host: ${hostId}`);
    
    // Set session ended flag
    await db.ref(FIREBASE_PATHS.SESSION_ENDED).set(true);
    
    // Clear all sessions and reset counters using new structure
    await Promise.all([
      db.ref(FIREBASE_PATHS.ACTIVE_USERS_PARTICIPANTS).remove(),
      db.ref(FIREBASE_PATHS.ACTIVE_USERS_HOSTS).remove(),
      db.ref(FIREBASE_PATHS.ACTIVE_USERS_COUNTS_PARTICIPANTS).set(0),
      db.ref(FIREBASE_PATHS.ACTIVE_USERS_COUNTS_HOSTS).set(0)
    ]);

    logger.info('Session ended successfully');
  }

  async checkSessionHealth() {
    const sessionEnded = await db.ref(FIREBASE_PATHS.SESSION_ENDED).once('value');
    return {
      ended: sessionEnded.val() === true,
      hasActiveHost: await this.hasActiveHostSession()
    };
  }

}

module.exports = new SessionService();