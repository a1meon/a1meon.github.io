import { notes } from '../../lib/home.mjs';

export default { watch: ['../../notes/*.md'], load: () => notes() };
