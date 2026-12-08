import { PbhCard } from './layout';

export default { title: 'PBH/Components', component: PbhCard };
export const Card = { args: { title: 'Example card' }, render: (args: { title: string }) => ({ props: args, template: '<pbh-card [title]="title">Card content</pbh-card>' }) };
