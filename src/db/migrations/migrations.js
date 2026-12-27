// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_episodios.sql';
import m0001 from './0001_detalles_episodio.sql';
import m0002 from './0002_pastillas.sql';
import m0003 from './0003_tomas.sql';
import m0004 from './0004_pastillas_repeticion.sql';
import m0005 from './0005_electrolitos.sql';
import m0006 from './0006_pastillas_stock.sql';
import m0007 from './0007_horarios_pastilla.sql';
import m0008 from './0008_agua.sql';
import m0009 from './0009_sintomas.sql';
import m0010 from './0010_mediciones.sql';
import m0011 from './0011_test_de_pie.sql';
import m0012 from './0012_controles.sql';

export default {
  journal,
  migrations: {
    m0000,
    m0001,
    m0002,
    m0003,
    m0004,
    m0005,
    m0006,
    m0007,
    m0008,
    m0009,
    m0010,
    m0011,
    m0012,
  },
};
