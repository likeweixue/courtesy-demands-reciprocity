export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/records/index',
    'pages/profile/index',
    'pages/ledger/create/index',
    'pages/record/create/index',
    'pages/person/detail/index'
  ],
  window: {
    backgroundTextStyle: 'dark',
    backgroundColor: '#f6f7f9',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '有来有往账本',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#7b8794',
    selectedColor: '#0051c3',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '礼簿',
        iconPath: 'assets/tabbar/ledger.svg',
        selectedIconPath: 'assets/tabbar/ledger-selected.svg'
      },
      {
        pagePath: 'pages/records/index',
        text: '往来',
        iconPath: 'assets/tabbar/exchange.svg',
        selectedIconPath: 'assets/tabbar/exchange-selected.svg'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: 'assets/tabbar/user.svg',
        selectedIconPath: 'assets/tabbar/user-selected.svg'
      }
    ]
  }
});
