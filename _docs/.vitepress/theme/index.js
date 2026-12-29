import DefaultTheme from 'vitepress/theme';
import './style.css';
import Layout from './Layout.vue';
import LiveLog from './LiveLog.vue';
import Downloads from './Downloads.vue';
import Home from './Home.vue';
import NoteList from './NoteList.vue';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('LiveLog', LiveLog);
    app.component('Downloads', Downloads);
    app.component('Home', Home);
    app.component('NoteList', NoteList);
  },
};
