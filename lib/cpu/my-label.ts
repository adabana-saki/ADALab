/** 自分の名前の表示。名前を入れずに CPU と遊ぶと「あなた」になるので、二重に付けない */
export const myLabel = (nickname: string) => (nickname === 'あなた' ? nickname : `${nickname} (あなた)`);
