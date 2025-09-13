import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs'; // run on server

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const question = formData.get('question');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Convert web File → Node File for OpenAI
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Upload file to OpenAI
    const uploadedFile = await openai.files.create({
      file: new File([buffer], file.name, { type: file.type }),
      purpose: 'assistants',
    });

    // Create assistant
    const assistant = await openai.beta.assistants.create({
      name: 'File QA Bot',
      model: 'gpt-4o-mini', // cheaper & faster
      tools: [{ type: 'file_search' }],
    });

    // Create thread with question + file (✅ FIXED: added tools inside attachment)
    const thread = await openai.beta.threads.create({
      messages: [
        {
          role: 'user',
          content: question || 'Summarize this file for me.',
          attachments: [
            {
              file_id: uploadedFile.id,
              tools: [{ type: 'file_search' }],
            },
          ],
        },
      ],
    });

    // Run assistant
    const run = await openai.beta.threads.runs.createAndPoll(thread.id, {
      assistant_id: assistant.id,
    });

    if (run.status === 'completed') {
      const messages = await openai.beta.threads.messages.list(thread.id);
      const answer = messages.data[0].content[0].text.value;
      return NextResponse.json({ answer });
    }

    return NextResponse.json(
      { error: 'Run failed', details: run },
      { status: 500 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

//before test code
// import { NextResponse } from 'next/server';
// import OpenAI from 'openai';

// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// export async function POST(req) {
//   try {
//     const formData = await req.formData();
//     const prompt = formData.get('prompt');
//     const file = formData.get('file');

//     console.log('formData');
//     console.log('prompt');
//     console.log('file');

//     let fileText = '';
//     if (file) {
//       console.log('file exists');
//       const buffer = Buffer.from(await file.arrayBuffer());
//       fileText = buffer.toString('utf-8');
//       // console.log('fileText', fileText);
//     }

//     const completion = await client.chat.completions.create({
//       model: 'gpt-3.5-turbo',
//       max_tokens: 100,
//       messages: [
//         { role: 'system', content: 'Always reply in max 2 lines.' },
//         { role: 'user', content: `${prompt}\n\nFile Content:\n${fileText}` },
//       ],
//     });

//     console.log('completion');

//     return NextResponse.json({
//       reply: completion.choices[0].message.content,
//     });
//   } catch (err) {
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }

// // import { NextResponse } from 'next/server';
// // import OpenAI from 'openai';

// // const apiKey =
// //   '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';
// // // const client = new OpenAI({
// // //   apiKey: process.env.OPENAI_API_KEY,
// // // });

// // const client = new OpenAI({ apiKey: apiKey });

// // export async function POST(req) {
// //   try {
// //     const { prompt } = await req.json();

// //     const completion = await client.chat.completions.create({
// //       model: 'gpt-3.5-turbo',
// //       messages: [
// //         { role: 'system', content: 'Always respond in maximum 2 lines.' },
// //         { role: 'user', content: prompt },
// //       ],
// //       max_tokens: 60,
// //     });

// //     return NextResponse.json({
// //       reply: completion.choices[0].message.content,
// //     });
// //   } catch (err) {
// //     return NextResponse.json({ error: err.message }, { status: 500 });
// //   }
// // }

// // // import { NextResponse } from 'next/server';
// // // import pdf from 'pdf-parse';
// // // import { OpenAI } from 'openai';

// // // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// // // export async function POST(req) {
// // //   try {
// // //     const form = await req.formData();
// // //     const file = form.get('file');
// // //     const question = form.get('question');

// // //     if (!file || !question) {
// // //       console.error('❌ Missing file or question');
// // //       return NextResponse.json(
// // //         { error: 'Missing file or question' },
// // //         { status: 400 }
// // //       );
// // //     }

// // //     // ✅ Correct way to read uploaded file as buffer
// // //     const arrayBuffer = await file.arrayBuffer();
// // //     const buffer = Buffer.from(arrayBuffer);

// // //     // ✅ Pass buffer directly to pdf-parse
// // //     const parsed = await pdf(buffer);
// // //     const text = parsed.text.slice(0, 3000);

// // //     const res = await openai.chat.completions.create({
// // //       model: 'gpt-4',
// // //       messages: [
// // //         {
// // //           role: 'system',
// // //           content: 'Answer questions based on this PDF content.',
// // //         },
// // //         { role: 'user', content: `PDF:\n${text}` },
// // //         { role: 'user', content: question },
// // //       ],
// // //     });

// // //     return NextResponse.json({ answer: res.choices[0].message.content });
// // //   } catch (err) {
// // //     console.error('❌ API Route Error:', err);
// // //     return NextResponse.json(
// // //       { error: 'Internal Server Error' },
// // //       { status: 500 }
// // //     );
// // //   }
// // // }
