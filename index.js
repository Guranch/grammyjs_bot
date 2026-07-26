require('dotenv').config();
const { Bot, GrammyError, HttpError, Keyboard, InlineKeyboard } = require('grammy');
const {hydrate} = require('@grammyjs/hydrate');

const bot = new Bot(process.env.BOT_API_KEY);
bot.use(hydrate());

bot.api.setMyCommands([
    {
        command: 'start', description: 'Start bot',
    },
    {
        command: 'hello',
        description: 'Get greetings',
    },
    {
        command: 'mood',
        description: 'Оценка настроения',
    },
    {
        command: 'share',
        description: 'Поделится данными',
    },
    {
        command: 'inline_keyboard',
        description: 'inline keyboard',
    },
    {
        command: 'menu',
        description: 'Получить меню'
    }

]
);

// bot.on('msg', async (ctx)=>{
//     console.log(ctx.from);
    
// })

bot.command('start', async (ctx) => {
    await ctx.react('🍾')
    await ctx.reply('Hello\\!I am bot\\. Tg channel: [links](https://t.me/vstup_kpi_chat)',
        {
            parse_mode:'MarkdownV2',
            disable_web_page_preview: true
        }
    );
})

const menuKeyboard = new InlineKeyboard()
    .text('Узнать статус заказа', 'order-status')
    .text('Обратится в поддержку', 'support');
const backKeyboard = new InlineKeyboard().text('< Назад в меню', 'back');

bot.command('menu', async (ctx) => {
    await ctx.reply('Выберите пункт из меню', {
        reply_markup: menuKeyboard, 
    });
});

bot.callbackQuery('order-status', async (ctx) => {
    await ctx.callbackQuery.message.editText('Статус заказа:в пути', {
        reply_markup: backKeyboard,
    });
    await ctx.answerCallbackQuery();
});


bot.callbackQuery('support', async (ctx) => {
    await ctx.callbackQuery.message.editText('Напишите ваш запрос', {
        reply_markup: backKeyboard,
    });
    await ctx.answerCallbackQuery();
});

bot.callbackQuery('back', async (ctx) => {
    await ctx.callbackQuery.message.editText('Выберите пункт из меню', {
        reply_markup: menuKeyboard,
    });
    await ctx.answerCallbackQuery();
});


bot.hears('ID', async (ctx) => {
    await ctx.reply(`Your ID: ${ctx.from.id}`);
})

bot.hears(/пипец/, async (ctx) => {
    await ctx.reply('ругаемся?');
})


bot.command('mood', async (ctx) =>{
   // const moodKeyboard = new Keyboard().text('Good').row().text('Norm').row().text('Bad').resized().oneTime()
    
    const moodLabels = ['Хорошо', 'Норм', 'Плохо']
    const rows = moodLabels.map((label) => {
        return [
            Keyboard.text(label)
        ]
    })
    const moodKeyboard2 = Keyboard.from(rows).resized()
    await ctx.reply('Как настроение?', {
        reply_markup: moodKeyboard2
    })
})

bot.command('share', async(ctx) => {
    const shareKeyboard= new Keyboard().requestLocation('Geo').requestContact('Contact').requestPoll('Question').placeholder('Напиши данные').resized()

    await ctx.reply('Чем хочешь поделится?', {
        reply_markup: shareKeyboard
    })
})

bot.command('inline_keyboard', async (ctx) =>{
    // const inlineKeyboard = new InlineKeyboard()
    // .text('1', 'button-1').row()
    // .text('2', 'button-2').row()
    // .text('3', 'button-3').row()

    const inline_keyboard2 = new InlineKeyboard().url('перейти в тг', 'https://t.me/vstup_kpi_chat')
    await ctx.reply('Choose number', {
        reply_markup: inline_keyboard2,
    })
})

bot.callbackQuery(/button-[1-3]/, async (ctx) => {
    await ctx.answerCallbackQuery('вы выбрали цифру!');
    await ctx.reply(`вы выбрали цифру: ${ctx.callbackQuery.data}`);
});

// bot.on('callback_query:data', async (ctx) => {
//         await ctx.answerCallbackQuery();
//     await ctx.reply(`вы выбрали цифру: ${ctx.callbackQuery.data}`);
// })


bot.on(':contact', async (ctx) => {
    await ctx.reply('thank you for your contacts')
})

bot.hears('Good', async (ctx) =>{
    await ctx.reply('Cool!', {
        reply_markup: {remove_keyboard: true}
    })
})

bot.command(['sayHello', 'hello', 'say_hi', 'hi'], async (ctx) => {
    await ctx.reply('Hello');
})

bot.catch((err) =>{
    const ctx = err.ctx;
    console.error(`Error while handling update ${ctx.update.update_id}:`);
    const e = err.error;


    if (e instanceof GrammyError){
        console.error("Error in request:", e.description);
    }else if (e instanceof HttpError){
        console.error("Could not contact with Telegram", e);
    }else{
        console.error("Unknown error:", e);
    }
} )

bot.start();