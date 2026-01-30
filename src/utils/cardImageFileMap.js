/*
 * @Author: fjyu9 fjyu9@iflytek.com
 * @Date: 2026-01-30 15:54:21
 * @LastEditors: fjyu9 fjyu9@iflytek.com
 * @LastEditTime: 2026-01-30 16:19:45
 * @FilePath: \塔罗牌抽取\src\utils\cardImageFileMap.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 塔罗牌本地图片文件完整映射表
 * 将 name_short 映射到实际的图片文件名
 * 根据data_cn.js中实际的name_short值创建
 */

export const cardImageFileMap = {
  // 大阿尔卡那 (Major Arcana) - 22张
  // 注意：ar00(愚人)在数据中位于ar21之后
  // 图片文件缺少_01_，所以从00跳到02
  'ar00': '00.jpg', // 愚人
  'ar01': '02.jpg', // 魔术师
  'ar02': '03.jpg', // 女祭司
  'ar03': '04.jpg', // 女皇
  'ar04': '05.jpg', // 皇帝
  'ar05': '06.jpg', // 教皇
  'ar06': '07.jpg', // 恋人
  'ar07': '08.jpg', // 战车
  'ar08': '09.jpg', // 力量
  'ar09': '10.jpg', // 隐士
  'ar10': '11.jpg', // 命运之轮
  'ar11': '12.jpg', // 正义
  'ar12': '13.jpg', // 倒吊人
  'ar13': '14.jpg', // 死神
  'ar14': '15.jpg', // 节制
  'ar15': '16.jpg', // 恶魔
  'ar16': '17.jpg', // 高塔
  'ar17': '18.jpg', // 星星
  'ar18': '19.jpg', // 月亮
  'ar19': '20.jpg', // 太阳
  'ar20': '21.jpg', // 审判
  'ar21': '22.jpg', // 世界

  // 权杖 (Wands) - 14张
  'wapa': '33.jpg', // 权杖侍从
  'wakn': '34.jpg', // 权杖骑士
  'waqu': '35.jpg', // 权杖女王
  'waki': '36.jpg', // 权杖国王
  'waac': '23.jpg', // 权杖王牌
  'wa02': '24.jpg', // 权杖二
  'wa03': '25.jpg', // 权杖三
  'wa04': '26.jpg', // 权杖四
  'wa05': '27.jpg', // 权杖五
  'wa06': '28.jpg', // 权杖六
  'wa07': '29.jpg', // 权杖七
  'wa08': '30.jpg', // 权杖八
  'wa09': '31.jpg', // 权杖九
  'wa10': '32.jpg', // 权杖十

  // 圣杯 (Cups) - 14张
  'cupa': '47.jpg', // 圣杯侍从
  'cukn': '48.jpg', // 圣杯骑士
  'cuqu': '49.jpg', // 圣杯女王
  'cuki': '50.jpg', // 圣杯国王
  'cuac': '37.jpg', // 圣杯王牌
  'cu02': '38.jpg', // 圣杯二
  'cu03': '39.jpg', // 圣杯三
  'cu04': '40.jpg', // 圣杯四
  'cu05': '41.jpg', // 圣杯五
  'cu06': '42.jpg', // 圣杯六
  'cu07': '43.jpg', // 圣杯七
  'cu08': '44.jpg', // 圣杯八
  'cu09': '45.jpg', // 圣杯九
  'cu10': '46.jpg', // 圣杯十

  // 星币 (Pentacles) - 14张
  'pepa': '75.jpg', // 星币侍从
  'pekn': '76.jpg', // 星币骑士
  'pequ': '77.jpg', // 星币女王
  'peki': '78.jpg', // 星币国王
  'peac': '65.jpg', // 星币王牌
  'pe02': '66.jpg', // 星币二
  'pe03': '67.jpg', // 星币三
  'pe04': '68.jpg', // 星币四
  'pe05': '69.jpg', // 星币五
  'pe06': '70.jpg', // 星币六
  'pe07': '71.jpg', // 星币七
  'pe08': '72.jpg', // 星币八
  'pe09': '73.jpg', // 星币九
  'pe10': '74.jpg', // 星币十

  // 宝剑 (Swords) - 14张
  'swpa': '61.jpg', // 宝剑侍从
  'swkn': '62.jpg', // 宝剑骑士
  'swqu': '63.jpg', // 宝剑女王
  'swki': '64.jpg', // 宝剑国王
  'swac': '51.jpg', // 宝剑王牌
  'sw02': '52.jpg', // 宝剑二
  'sw03': '53.jpg', // 宝剑三
  'sw04': '54.jpg', // 宝剑四
  'sw05': '55.jpg', // 宝剑五
  'sw06': '56.jpg', // 宝剑六
  'sw07': '57.jpg', // 宝剑七
  'sw08': '58.jpg', // 宝剑八
  'sw09': '59.jpg', // 宝剑九
  'sw10': '60.jpg'  // 宝剑十
}
